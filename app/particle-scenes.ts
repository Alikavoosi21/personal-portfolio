import { noise, type Point } from "./artwork-shapes";
import { ease, mix } from "./story-camera";

export type SceneInk = { ctx: CanvasRenderingContext2D; sx: number; sy: number; phase: number };

export function decodeHand(asset: Int16Array): Point[][] {
  const groups: Point[][] = Array.from({ length: 9 }, () => []);
  for (let index = 0; index < asset.length; index += 3) {
    groups[asset[index + 2]]?.push([asset[index] / 10000, asset[index + 1] / 10000]);
  }
  return groups;
}

const handColors = ["#486956", "#6d8c70", "#90a582", "#adc393", "#cfdbad", "#edf0bf", "#ffe1a0"];
const button: Point = [-.727, .573];

function light(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, intensity: number) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(255, 218, 139, ${.63 * intensity})`);
  glow.addColorStop(.28, `rgba(253, 184, 89, ${.22 * intensity})`);
  glow.addColorStop(1, "rgba(253, 184, 89, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function handCloud(ctx: CanvasRenderingContext2D, points: Point[], unit: number, size: number, dx = 0, dy = 0) {
  for (const [x, y] of points) {
    ctx.fillRect((x + dx) * unit - size / 2, (y + dy) * unit - size / 2, size, size);
  }
}

export function drawDecisionHand({ ctx, sx, phase }: SceneInk, groups: Point[][]) {
  const reach = ease(.07, .34, phase);
  const press = ease(.53, .77, phase);
  const release = ease(.86, 1, phase);
  const handX = .13 * (1 - reach) + .012 * press;
  const handY = -.14 * (1 - reach) + .14 * press - .032 * release;
  const buttonY = .024 * press - .011 * release;
  const dotSize = Math.max(.72, Math.min(1.38, sx * .004));
  const opacity = ctx.globalAlpha;
  const emphasis = ease(.32, .70, phase);
  light(ctx, button[0] * sx, (button[1] + buttonY) * sx, Math.min(65, sx * .22), .18 + emphasis * .78);
  ctx.globalAlpha = opacity * .53;
  ctx.fillStyle = "#7da18a";
  handCloud(ctx, groups[8], sx, dotSize);
  ctx.globalAlpha = opacity * mix(.53, 1, emphasis);
  ctx.fillStyle = "#ffe09a";
  handCloud(ctx, groups[7], sx, dotSize, 0, buttonY);
  ctx.globalAlpha = opacity * mix(.54, 1, reach);
  for (const [index, color] of handColors.entries()) {
    ctx.fillStyle = color;
    handCloud(ctx, groups[index], sx, dotSize * (index > 3 ? 1.1 : .83), handX, handY);
  }
  ctx.globalAlpha = opacity;
}

function roundedOutline(width: number, height: number, radius: number): Point[] {
  return Array.from({ length: 4 }, (_, index) => {
    const a = index * Math.PI / 2;
    const cx = Math.sign(Math.cos(a + Math.PI / 4)) * (width / 2 - radius);
    const cy = Math.sign(Math.sin(a + Math.PI / 4)) * (height / 2 - radius);
    return Array.from({ length: 16 }, (_, step): Point => {
      const angle = a + step / 15 * Math.PI / 2;
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    });
  }).flat();
}

function pathDots(path: Point[], step: number, close = false): Point[] {
  const sequence = close ? [...path, path[0]] : path;
  return sequence.slice(1).flatMap(([x, y], index) => {
    const [a, b] = sequence[index];
    const count = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / step));
    return Array.from({ length: count }, (_, dot): Point => [mix(a, x, dot / count), mix(b, y, dot / count)]);
  });
}

const width = .64;
const height = 1.31;
const border = roundedOutline(width, height, .106);
const outline = pathDots(border, .011, true);
const insetOutline = pathDots(roundedOutline(width - .055, height - .053, .072), .013, true);
const logicPaths = pathDots([[-.19, -.19], [-.19, .018], [-.16, .055], [.14, .055], [.18, .1]], .016);
const chipRows: Point[] = Array.from({ length: 33 }, (_, index) => {
  const chip = Math.floor(index / 11);
  const relative = index % 11;
  return [-.19 + relative % 4 * .035 + (chip === 1 ? .175 : 0), -.44 + chip * .36 + Math.floor(relative / 4) * .041];
});
const feedbackRing: Point[] = Array.from({ length: 32 }, (_, index) => {
  const a = index * Math.PI / 16;
  return [.106 * Math.cos(a), .107 * Math.sin(a) - .025];
});
const faceMesh: Point[] = Array.from({ length: 357 }, (_, index) => [
  ((index % 17) - 8) * .033 + (noise(index) - .5) * .008,
  (Math.floor(index / 17) - 10) * .057 + (noise(index + 91) - .5) * .012,
]);

export function drawAssembledProduct({ ctx, sx, sy, phase }: SceneInk) {
  const opacity = ctx.globalAlpha;
  const assembly = ease(.56, 1, phase);
  const pullback = ease(.59, .96, phase);
  const unit = Math.min(sx * 1.03, sy * 1.37, 266) * mix(1, .72, pullback);
  const yaw = mix(-.51, -.33, ease(.16, .93, phase));
  const pitch = mix(.22, -.13, ease(.1, .9, phase));
  const spacing = mix(.65, .32, assembly);
  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);
  const sinPitch = Math.sin(pitch);
  const cosPitch = Math.cos(pitch);
  const pixel = Math.max(.62, unit * .0062);
  const project = ([x, y]: Point, depth: number): Point => {
    const z = depth * cosYaw - x * sinYaw;
    const vertical = y * cosPitch - z * sinPitch;
    const perspective = unit / (1 + .13 * z);
    return [(x * cosYaw + depth * sinYaw) * perspective, vertical * perspective + 42 * pullback];
  };

  function dots(points: Point[], depth: number, color: string, diameter = pixel) {
    ctx.fillStyle = color;
    for (const point of points) {
      const [x, y] = project(point, depth);
      ctx.fillRect(x - diameter / 2, y - diameter / 2, diameter, diameter);
    }
  }

  for (let index = 0; index < 3; index++) {
    const reveal = ease(index * .121, index * .121 + .32, phase);
    if (!reveal) continue;
    const depth = (1 - index) * (spacing + .12 * (1 - reveal));
    ctx.globalAlpha = opacity * reveal * .81;
    if (index > 0) {
      ctx.beginPath();
      border.forEach((point, corner) => {
        const [x, y] = project(point, depth);
        if (corner === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = "rgba(19, 40, 32, .71)";
      ctx.fill();
    }
    dots(outline, depth, ["#8eac8f", "#acc79a", "#d8e6b9"][index]);
    if (index === 0) {
      dots(insetOutline, depth, "#4e7b6c", pixel * .78);
    } else if (index === 1) {
      dots(chipRows, depth, "#91ad81", pixel * .86);
      const signal = ease(.45, .82, phase);
      dots(logicPaths.slice(0, Math.ceil(logicPaths.length * signal)), depth, "#ffd186", pixel * 1.15);
    } else {
      ctx.globalAlpha = opacity * reveal * .37;
      dots(faceMesh, depth, "#8eb190", pixel * .54);
      ctx.globalAlpha = opacity * reveal;
      dots(feedbackRing, depth, "#d4e5af", pixel * 1.08);
      const signal = ease(.58, .87, phase);
      if (signal > 0) {
        const [x, y] = project([0, .27], depth);
        light(ctx, x, y, Math.min(42, unit * .18), signal);
        ctx.globalAlpha = opacity * signal;
        dots([[0, .27]], depth, "#ffe8aa", pixel * 3.3);
      }
    }
  }
  ctx.globalAlpha = opacity;
}
