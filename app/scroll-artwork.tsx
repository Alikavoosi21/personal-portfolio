"use client";

import { useEffect, useRef } from "react";
import { heroScatter, noise, origin, pieceCount, shapes, valueOffsets, type Point } from "./artwork-shapes";
import { paintBrain } from "./brain-artwork";
import { decodeHand, drawAssembledProduct, drawDecisionHand } from "./particle-scenes";
import { cameraPose, ease, mix } from "./story-camera";
import { drawDataFocus, drawMarketing, drawValueChain } from "./story-illustrations";

type SceneFrame = {
  name: string;
  scrollCenter: number;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  copy: HTMLElement | null;
};

const paperColors = ["#285547", "#a36b22", "#537751", "#4b5648"];
const heroInkColors = ["#233581", "#285547", "#a3462c", "#2f45bf", "#765020"];
const nightColors = ["#e4f8ac", "#ffc267", "#83cbb1", "#d0e2d3"];
const splitStage = new Set(["experience", "insight"]);
const illustrations = new Map([
  ["data", drawDataFocus],
  ["value", drawValueChain],
  ["marketing", drawMarketing],
  ["product", drawAssembledProduct],
]);
const pieces = Array.from({ length: pieceCount }, (_, index) => ({
  color: Math.floor(noise(index + 312) * 4),
  size: .75 + noise(index + 54) * 1.22,
  rotation: noise(index + 77) * Math.PI,
  shape: Math.floor(noise(index + 111) * 4),
  drift: noise(index + 226) - .5,
}));

export function ScrollArtwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const story = canvas?.closest<HTMLElement>(".story");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !story) return;

    const surface = canvas;
    const context = ctx;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 880px)");
    const sections = Array.from(story.querySelectorAll<HTMLElement>("[data-scene]"));
    const asset = new AbortController();
    let brain: Int16Array | null = null;
    let hand: Point[][] | null = null;
    let handMorph = shapes.behavior;
    let frames: SceneFrame[] = [];
    let valueFrame: SceneFrame | undefined;
    let behaviorFrame: SceneFrame | undefined;
    let request = 0;
    let width = 0;
    let height = 0;
    let needsMeasurement = true;
    let visualScroll = window.scrollY;
    let lastFrameTime = 0;

    function measure() {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, narrow.matches ? 1.25 : 2);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      frames = sections.flatMap(section => {
        const name = section.dataset.scene;
        const frame = section.querySelector<HTMLElement>("[data-shape-frame]");
        if (!name || !frame) return [];
        const box = frame.getBoundingClientRect();
        const bounds = section.getBoundingClientRect();
        const center = bounds.top + bounds.height / 2;
        const radius = Math.min(box.width, box.height * 1.3) * .48;
        const anatomyRadius = Math.min(box.width * .59, box.height * .67);
        const scaleX = name === "closing" || name === "hero" ? box.width / 2
          : splitStage.has(name) ? anatomyRadius
          : name === "behavior" ? Math.min(box.width * .47, box.height * .64)
          : name === "marketing" && narrow.matches ? Math.min(box.width * .46, box.height * .9)
          : name === "value" ? box.width * .49
          : name === "product" ? Math.min(box.width * .47, box.height * 1.25)
          : radius;
        return [{
          name,
          scrollCenter: window.scrollY + center,
          copy: section.querySelector<HTMLElement>(".stage-copy"),
          x: box.left + box.width / 2,
          y: height / 2 + box.top + box.height / 2 - center,
          scaleX,
          scaleY: name === "closing" ? Math.min(height * .47, box.height * .56)
            : name === "hero" || name === "value" || name === "product" ? box.height / 2
            : name === "behavior" ? scaleX
            : radius * .82,
        }];
      });
      valueFrame = frames.find(frame => frame.name === "value");
      behaviorFrame = frames.find(frame => frame.name === "behavior");
      needsMeasurement = false;
    }

    function glow(x: number, y: number, amount: number, radius: number, yellow: boolean) {
      if (amount <= 0) return;
      const halo = context.createRadialGradient(x, y, 4, x, y, radius);
      halo.addColorStop(0, yellow ? `rgba(255, 193, 76, ${.51 * amount})` : `rgba(241, 225, 111, ${.27 * amount})`);
      halo.addColorStop(.38, `rgba(210, 189, 72, ${.18 * amount})`);
      halo.addColorStop(1, "rgba(215, 188, 72, 0)");
      context.fillStyle = halo;
      context.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }

    function draw(timestamp: number) {
      request = 0;
      if (needsMeasurement) measure();
      if (!width || !height || !frames.length) return;
      const targetScroll = window.scrollY;
      const delta = Math.min(50, Math.max(0, timestamp - (lastFrameTime || timestamp)));
      lastFrameTime = timestamp;
      const gap = targetScroll - visualScroll;
      if (motion.matches || Math.abs(gap) > height * 1.5 || Math.abs(gap) < .3) {
        visualScroll = targetScroll;
      } else {
        visualScroll += gap * (1 - Math.exp(-delta / 95));
      }
      if (Math.abs(targetScroll - visualScroll) >= .3) {
        request = window.requestAnimationFrame(draw);
      } else {
        lastFrameTime = 0;
      }
      const scrollCenter = visualScroll + height / 2;
      const activeIndex = frames.findIndex(frame => frame.scrollCenter > scrollCenter);
      const previous = frames[Math.max(0, activeIndex < 0 ? frames.length - 1 : activeIndex - 1)];
      const next = frames[activeIndex < 0 ? frames.length - 1 : activeIndex];
      const distance = next.scrollCenter - previous.scrollCenter;
      const progress = distance ? (scrollCenter - previous.scrollCenter) / distance : 0;
      const small = narrow.matches;
      const still = motion.matches;
      const entering = previous.name !== next.name;
      const closeUp = entering && previous.name === "experience" && next.name === "insight";
      const amount = still ? Number(progress >= .5)
        : closeUp ? ease(.43, .87, progress)
        : small ? ease(.32, .67, progress) : ease(.17, .83, progress);
      const currentName = amount >= .5 ? next.name : previous.name;
      const weight = (name: string) => (previous.name === name ? 1 - amount : 0) + (next.name === name ? amount : 0);
      const movement = still || !entering ? 0 : Math.sin(Math.PI * amount);
      const portraitOffset = weight("hero") ? (scrollCenter - frames[0].scrollCenter) * weight("hero") : 0;
      const followFrame = (frame: SceneFrame) => {
        if (frame.name !== "behavior" && frame.name !== "product") return 0;
        const distance = frame.scrollCenter - scrollCenter;
        return Math.min(height * .27, Math.max(-height * .27, distance)) * ease(.38, .94, weight(frame.name));
      };
      const x = mix(previous.x, next.x, amount);
      const y = mix(previous.y + followFrame(previous), next.y + followFrame(next), amount) - portraitOffset;
      const scaleX = mix(previous.scaleX, next.scaleX, amount);
      const scaleY = mix(previous.scaleY, next.scaleY, amount);
      const valuePhase = still || !valueFrame ? 1 : ease(-height * .43, height * .29, scrollCenter - valueFrame.scrollCenter);
      const behaviorPhase = still || !behaviorFrame ? 1 : ease(-height * .43, height * .31, scrollCenter - behaviorFrame.scrollCenter);
      const phaseFor = (frame: SceneFrame) => {
        if (still) return 1;
        if (frame.name === "value") return valuePhase;
        if (frame.name === "behavior") return behaviorPhase;
        const product = frame.name === "product";
        return ease(-height * (product ? .42 : .47), height * (product ? .25 : .14), scrollCenter - frame.scrollCenter);
      };
      const entersData = !still && entering && next.name === "data";
      const detailFor = (frame: SceneFrame) => {
        const phase = phaseFor(frame);
        if (frame.name === "data") return mix(.18, 1, ease(.1, .94, phase));
        if (frame.name === "marketing") return mix(.35, .1, phase);
        if (frame.name === "product") return 1 - ease(.08, .43, phase);
        if (frame.name === "behavior" && hand) return 1 - ease(.16, .63, phase);
        return 1;
      };
      const shapeFor = (name: string) => name === "behavior" ? handMorph : shapes[name];
      const camera = cameraPose(previous.name, next.name, progress, { value: valuePhase, behavior: behaviorPhase }, small, still);

      surface.dataset.currentScene = currentName;
      surface.dataset.cameraZoom = camera.zoom.toFixed(2);
      surface.dataset.cameraPan = camera.x.toFixed(2);
      surface.dataset.cameraTilt = camera.roll.toFixed(2);

      for (const frame of frames) {
        if (!frame.copy || small) continue;
        const entry = frame === next ? ease(.55, .86, progress) : 0;
        const exit = frame === previous ? 1 - ease(.23, .51, progress) : 0;
        const end = frame === previous && !entering
          ? 1 - ease(.16, .48, (scrollCenter - frame.scrollCenter) / height) : 1;
        const opacity = (still ? 1 : Math.max(entry, exit) * end).toFixed(3);
        const offset = frame === next && entering ? 1 - entry : exit - 1;
        if (frame.copy.style.getPropertyValue("--copy-opacity") !== opacity) {
          frame.copy.style.setProperty("--copy-opacity", opacity);
          frame.copy.style.setProperty("--copy-shift", `${(offset * 12).toFixed(1)}px`);
        }
      }

      context.clearRect(0, 0, width, height);
      if (surface.getBoundingClientRect().bottom <= 0) return;

      context.save();
      context.translate(x + camera.x * scaleX, y + camera.y * scaleY);
      context.rotate(camera.roll);
      context.scale(camera.zoom, camera.zoom * camera.pitch);
      context.translate(-x, -y);

      const lamp = ease(.52, 1, weight("lamp"));
      const links = ease(.46, 1, weight("value"));
      glow(x, y - 24, lamp, Math.min(width * .57, 660), true);
      glow(x + mix(valueOffsets[0], valueOffsets[4], valuePhase) * scaleX, y, links, Math.min(width * .39, 440), false);

      if (!still && previous.name === "marketing" && next.name === "lamp") {
        const relay = ease(.13, .72, progress);
        const relayX = mix(previous.x, next.x, relay);
        const relayY = mix(previous.y, next.y, relay);
        const pulse = Math.sin(Math.PI * relay);
        glow(relayX, relayY, pulse, 125, true);
        context.save();
        context.globalAlpha = pulse;
        context.beginPath();
        context.arc(relayX, relayY, 6, 0, Math.PI * 2);
        context.fillStyle = "#fff0b0";
        context.fill();
        context.restore();
      }
      if (!still && previous.name === "lamp" && next.name === "product") {
        const beam = ease(.06, .67, progress);
        const departure = Math.sin(Math.PI * beam);
        const ray = context.createLinearGradient(previous.x, previous.y, next.x, next.y);
        ray.addColorStop(0, `rgba(255, 209, 115, ${.33 * departure})`);
        ray.addColorStop(1, "rgba(255, 209, 115, 0)");
        context.fillStyle = ray;
        context.beginPath();
        context.moveTo(previous.x, previous.y - 19);
        context.lineTo(mix(previous.x, next.x, beam) - scaleX * .6 * beam, mix(previous.y, next.y, beam));
        context.lineTo(mix(previous.x, next.x, beam) + scaleX * .6 * beam, mix(previous.y, next.y, beam));
        context.closePath();
        context.fill();
        glow(x, y, departure * .63, Math.min(285, scaleX), true);
      }

      const hero = weight("hero");
      if (hero > .45) {
        const original = frames[0];
        context.lineJoin = "round";
        context.lineCap = "round";
        context.lineWidth = small ? 2.25 : 3;
        const ink = ease(.45, 1, hero);
        context.globalAlpha = ink * .88;
        for (const [index, path] of origin.entries()) {
          context.strokeStyle = heroInkColors[Math.floor(index * .61) % heroInkColors.length];
          context.beginPath();
          for (const [point, [px, py]] of path.entries()) {
            const posX = original.x + px * original.scaleX;
            const posY = original.y + py * original.scaleY - (scrollCenter - original.scrollCenter);
            if (point === 0) context.moveTo(posX, posY);
            else context.lineTo(posX, posY);
          }
          context.stroke();
        }
        if (!still) {
          context.globalAlpha = ink * .53;
          const y = original.y - (scrollCenter - original.scrollCenter);
          for (let index = 0; index < heroScatter.length; index += small ? 2 : 1) {
            const [px, py] = heroScatter[index];
            context.fillStyle = heroInkColors[index % heroInkColors.length];
            const size = index % 9 === 0 ? 2.35 : 1.25;
            context.fillRect(original.x + px * original.scaleX, y + py * original.scaleY, size, size);
          }
        }
        context.globalAlpha = 1;
      }

      const anatomy = brain ? weight("experience") + weight("insight") : 0;
      if (anatomy > .02 && brain) {
        context.save();
        const experience = frames.find(frame => frame.name === "experience");
        const assembling = small && !still && experience && weight("experience") > 0
          ? ease(-height * .55, -height * .02, scrollCenter - experience.scrollCenter)
          : 1;
        const scatter = assembling < 1 ? frames[0] : splitStage.has(previous.name) ? next : previous;
        const shapeFrame = splitStage.has(previous.name) && splitStage.has(next.name)
          ? { x, y, scaleX: mix(previous.scaleX, next.scaleX, amount) }
          : splitStage.has(previous.name) ? previous : next;
        const open = weight("insight");
        const dissolve = !still && next.name === "behavior" ? .52 * ease(.24, .64, progress) : 0;
        paintBrain(context, brain, {
          x: shapeFrame.x,
          y: shapeFrame.y + (small && previous.name === "hero" && next.name === "experience"
            ? Math.max(0, next.scrollCenter - scrollCenter) * (1 - amount)
            : 0),
          scale: shapeFrame.scaleX * (1 - open * .10),
          yaw: mix(.99, .04, closeUp && !still ? ease(.10, .81, progress) : open),
          split: open * (width < 560 ? .31 : small ? .49 : .61),
        }, {
          x: scatter.x,
          y: scatter.y + followFrame(scatter) - portraitOffset,
          scaleX: scatter.scaleX,
          scaleY: scatter.scaleY,
          points: scatter.name === "hero" ? heroScatter : shapeFor(scatter.name),
        }, anatomy * assembling * (1 - dissolve), width < 560, anatomy * (1 - dissolve));
        surface.dataset.brainAssembly = assembling.toFixed(2);
        context.restore();
      }

      if (anatomy >= .999) {
        context.restore();
        return;
      }
      const from = shapeFor(previous.name);
      const to = shapeFor(next.name);
      const closing = weight("closing");
      const shotX = next.name === "behavior" ? -.58 : next.name === "marketing" ? 1.3 : .38;
      const shotY = next.name === "data" ? 1.8 : next.name === "value" ? -.88 : .6;
      const paper = hero > .6;
      const zoomFactor = small ? .82 : 1;
      const isolatedPoint = entersData ? ease(.14, .43, progress) * (1 - ease(.51, .84, progress)) : 0;
      const sceneDetail = mix(detailFor(previous), detailFor(next), amount);
      const detail = entersData ? Math.max(sceneDetail, movement * .72) : sceneDetail;

      for (let index = 0; detail > .005 && index < pieceCount; index++) {
        const piece = pieces[index];
        const posX = mix(previous.x + from[index][0] * previous.scaleX, next.x + to[index][0] * next.scaleX, amount)
          + piece.drift * movement * 86 * shotX;
        const posY = y + mix(from[index][1] * previous.scaleY, to[index][1] * next.scaleY, amount)
          + piece.drift * movement * 120 * shotY;
        const size = piece.size * zoomFactor * (1 + closing * .31 + links * .16);
        context.save();
        context.globalAlpha = (1 - anatomy) * detail * mix(.94, .68, closing) * (paper ? .56 : 1);
        context.fillStyle = lamp > .5 || links > .42 && index % 5 !== 0
          ? (index % 3 ? "#ffde80" : "#fff2c3")
          : (paper ? paperColors : nightColors)[piece.color];
        context.translate(posX, posY);
        context.rotate(piece.rotation + movement * piece.drift * 3);
        if (piece.shape === 0) {
          context.beginPath();
          context.arc(0, 0, size, 0, Math.PI * 2);
          context.fill();
        } else if (piece.shape === 1) {
          context.beginPath();
          context.moveTo(0, -size * 1.45);
          context.lineTo(size, size);
          context.lineTo(-size, size);
          context.closePath();
          context.fill();
        } else if (piece.shape === 2) {
          context.fillRect(-size * 1.2, -size * .52, size * 2.4, size * 1.04);
        } else {
          context.fillRect(-size * .68, -size * .68, size * 1.36, size * 1.36);
        }
        context.restore();
      }

      for (const frame of entering ? [previous, next] : [next]) {
        const drawIllustration = illustrations.get(frame.name);
        let opacity = ease(.15, .8, weight(frame.name));
        let phase = phaseFor(frame);
        if (!still && entering && frame === next) {
          if (next.name === "data") {
            opacity = Math.max(opacity, isolatedPoint);
          } else if (next.name === "behavior" || next.name === "marketing") {
            opacity = Math.max(opacity, ease(.17, .64, progress));
            if (next.name === "behavior") phase = Math.max(phase, .31 * ease(.16, .84, progress));
          } else if (next.name === "product") {
            phase = Math.max(phase, .54 * ease(.23, .85, progress));
          }
        } else if (!still && entering && frame === previous) {
          if (entersData) opacity *= 1 - ease(.11, .41, progress);
          if (next.name === "lamp") opacity *= 1 - ease(.24, .61, progress);
        }
        if (opacity <= 0 || (!drawIllustration && !(frame.name === "behavior" && hand))) continue;
        context.save();
        context.translate(x, y);
        context.globalAlpha = opacity;
        const ink = { ctx: context, sx: scaleX, sy: scaleY, phase };
        if (frame.name === "behavior" && hand) drawDecisionHand(ink, hand);
        else drawIllustration?.(ink);
        context.restore();
      }
      context.restore();
    }

    function schedule() {
      if (!request) request = window.requestAnimationFrame(draw);
    }

    function resize() {
      visualScroll = window.scrollY;
      lastFrameTime = 0;
      needsMeasurement = true;
      schedule();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(story);
    observer.observe(surface);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    motion.addEventListener("change", schedule);
    document.fonts.ready.then(() => { if (!asset.signal.aborted) schedule(); });
    schedule();

    fetch(`${process.env.NEXT_PUBLIC_ASSET_PREFIX}/brain-points.bin`, { signal: asset.signal })
      .then(response => response.ok ? response.arrayBuffer() : null)
      .then(buffer => {
        if (asset.signal.aborted || !buffer || buffer.byteLength === 0 || buffer.byteLength % 12 !== 0) return;
        brain = new Int16Array(buffer);
        surface.dataset.brainPoints = String(brain.length / 6);
        schedule();
      })
      .catch(() => {});

    fetch(`${process.env.NEXT_PUBLIC_ASSET_PREFIX}/decision-hand.bin`, { signal: asset.signal })
      .then(response => response.ok ? response.arrayBuffer() : null)
      .then(buffer => {
        if (asset.signal.aborted || !buffer || buffer.byteLength % 6 !== 0 || buffer.byteLength < pieceCount * 6) return;
        hand = decodeHand(new Int16Array(buffer));
        const ordered = hand.flat().sort((a, b) => Math.round(a[0] * 8) - Math.round(b[0] * 8) || a[1] - b[1]);
        if (!ordered.length) { hand = null; return; }
        handMorph = Array.from({ length: pieceCount }, (_, index) => ordered[Math.floor(index * ordered.length / pieceCount)]);
        surface.dataset.handPoints = String(ordered.length);
        schedule();
      })
      .catch(() => {});

    return () => {
      asset.abort();
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", schedule);
      window.cancelAnimationFrame(request);
    };
  }, []);

  return (
    <div className="story-visual" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
