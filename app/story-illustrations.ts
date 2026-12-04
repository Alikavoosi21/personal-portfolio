import { featuredProduct, incumbentProducts, marketShelf, noise, valueOffsets, type Point } from "./artwork-shapes";
import type { SceneInk as Ink } from "./particle-scenes";
import { ease, mix } from "./story-camera";

const productSurface = Array.from({ length: 235 }, (_, index) => {
  const y = mix(-.608, .283, noise(index + 207));
  const width = y < -.375 ? mix(.07, .111, ease(-.61, -.375, y))
    : y < -.28 ? mix(.111, .203, ease(-.375, -.28, y)) : .202;
  const side = Math.sin((noise(index + 199) - .5) * Math.PI);
  return {
    x: width * side,
    y,
    light: .14 + ease(-.62, .81, side) * .38,
    size: .38 + noise(index + 233) * .66,
  };
});

function trace({ ctx, sx, sy }: Ink, path: readonly Point[], amount: number, color: string, width = 2) {
  if (amount <= 0) return;
  const end = (path.length - 1) * amount;
  const whole = Math.min(path.length - 1, Math.floor(end));
  ctx.beginPath();
  ctx.moveTo(path[0][0] * sx, path[0][1] * sy);
  for (let index = 1; index <= whole; index++) ctx.lineTo(path[index][0] * sx, path[index][1] * sy);
  if (whole < path.length - 1) {
    const [x, y] = path[whole];
    const [nextX, nextY] = path[whole + 1];
    ctx.lineTo(mix(x, nextX, end - whole) * sx, mix(y, nextY, end - whole) * sy);
  }
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawDataFocus(ink: Ink) {
  const { ctx, sx, sy, phase } = ink;
  const x = .53 * sx;
  const y = .20 * sy;
  const opening = ease(.08, .45, phase);
  const radius = mix(13, 6, ease(.43, 1, phase));
  ctx.beginPath();
  ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255, 214, 134, ${opening})`;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  dot(ctx, x, y, radius * .55, "#ffdc8f");
}

export function drawMarketing(ink: Ink) {
  const { ctx, sx, sy, phase } = ink;
  const opacity = ctx.globalAlpha;
  const arrival = ease(.31, .84, phase);
  ctx.save();
  ctx.globalAlpha = opacity * ease(0, .36, phase) * .5;
  trace(ink, marketShelf, 1, "#91a994", 1);
  for (const [index, path] of incumbentProducts.entries()) {
    const flow = ease(index * .055, index * .055 + .24, phase);
    ctx.globalAlpha = opacity * flow * .63;
    traceParticles(ink, path, 35, "#86b19b", 27 * index);
  }
  if (arrival > 0) {
    ctx.translate(0, -.16 * sy * (1 - arrival));
    const radius = Math.min(sx * .59, 200);
    const glow = ctx.createRadialGradient(0, -.1 * sy, 2, 0, -.1 * sy, radius);
    glow.addColorStop(0, "rgba(255, 208, 114, .42)");
    glow.addColorStop(.45, "rgba(249, 199, 99, .19)");
    glow.addColorStop(1, "rgba(253, 204, 111, 0)");
    ctx.globalAlpha = opacity * arrival;
    ctx.fillStyle = glow;
    ctx.fillRect(-radius, -.1 * sy - radius, radius * 2, radius * 2);
    for (const { x, y, size, light } of productSurface) {
      ctx.globalAlpha = opacity * arrival * light;
      dot(ctx, x * sx, y * sy, size, "#ffe9ae");
    }
    ctx.globalAlpha = opacity * arrival;
    for (const [index, path] of featuredProduct.entries()) {
      traceParticles(ink, path, index === 0 ? 126 : 66, index === 0 ? "#ffde8d" : "#fff0b5", index * 149);
    }
    dot(ctx, 0, -.025 * sy, 2.5, "#fff4d1");
  }
  ctx.restore();
}

function traceParticles({ ctx, sx, sy }: Ink, path: readonly Point[], count: number, color: string, seed: number) {
  const segments = path.slice(1).map(([x, y], index) => {
    const [startX, startY] = path[index];
    return { x: startX, y: startY, dx: x - startX, dy: y - startY, length: Math.hypot((x - startX) * sx, (y - startY) * sy) };
  });
  const length = segments.reduce((total, segment) => total + segment.length, 0);
  const opacity = ctx.globalAlpha;
  let index = 0;
  let covered = 0;
  for (let point = 0; point < count; point++) {
    const distance = (point + noise(seed + point) * .7) / count * length;
    while (index < segments.length - 1 && distance > covered + segments[index].length) {
      covered += segments[index].length;
      index++;
    }
    const { x, y, dx, dy, length: segmentLength } = segments[index];
    const portion = segmentLength ? (distance - covered) / segmentLength : 0;
    ctx.globalAlpha = opacity * (.38 + .62 * noise(seed + point + 93));
    const size = .55 + noise(seed + point + 101) * 1.1;
    dot(ctx, (x + dx * portion) * sx + (noise(seed + point + 9) - .5) * 3,
      (y + dy * portion) * sy + (noise(seed + point + 29) - .5) * 3, size, color);
  }
  ctx.globalAlpha = opacity;
}

export function drawValueChain(ink: Ink) {
  const { ctx, sx, sy, phase } = ink;
  ctx.lineWidth = 2;
  const start = valueOffsets[0] * sx;
  const end = valueOffsets[valueOffsets.length - 1] * sx;
  const leader = mix(start, end, phase);
  ctx.strokeStyle = "#8e8050";
  ctx.beginPath();
  ctx.moveTo(start, 0);
  ctx.lineTo(end, 0);
  ctx.stroke();
  ctx.strokeStyle = "#ffcf71";
  ctx.beginPath();
  ctx.moveTo(start, 0);
  ctx.lineTo(leader, 0);
  ctx.stroke();
  for (const [index, offset] of valueOffsets.entries()) {
    const light = ease(index * .226, index * .226 + .095, phase);
    ctx.beginPath();
    ctx.ellipse(offset * sx, 0, sx * .179, sy * .27, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 224, 143, ${.26 + light * .69})`;
    ctx.lineWidth = 1.5 + light * 1.3;
    ctx.stroke();
  }
  dot(ctx, leader, 0, 5, "#fff0b6");
}

