import type { Point } from "./artwork-shapes";

type BrainView = {
  x: number;
  y: number;
  scale: number;
  yaw: number;
  split: number;
};

type Scatter = {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  points: Point[];
};

const colors = ["#6da99c", "#fbcb69", "#c0e59c", "#e5ebe3", "#a9c4f1"];

export function paintBrain(
  ctx: CanvasRenderingContext2D,
  cloud: Int16Array,
  view: BrainView,
  scatter: Scatter,
  weight: number,
  small: boolean,
  opacityWeight = weight,
) {
  const cosine = Math.cos(view.yaw);
  const sine = Math.sin(view.yaw);
  const pitch = -.13;
  const cPitch = Math.cos(pitch);
  const sPitch = Math.sin(pitch);
  const interval = small ? 18 : 6;
  const pixel = small ? 1.32 : 1.57;
  const fade = Math.min(1, opacityWeight * 1.18);
  const spread = view.scale * view.split;
  const halo = ctx.createRadialGradient(view.x, view.y, 15, view.x, view.y, view.scale * 1.6);
  halo.addColorStop(0, `rgba(154, 220, 154, ${.11 * fade})`);
  halo.addColorStop(.56, `rgba(114, 163, 169, ${.08 * fade})`);
  halo.addColorStop(1, "rgba(114, 163, 169, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(view.x - view.scale * 1.6, view.y - view.scale * 1.6, view.scale * 3.2, view.scale * 3.2);

  for (let index = 0; index < cloud.length; index += interval) {
    const point = index / 6;
    const x = cloud[index] / 24000;
    const y = cloud[index + 1] / 24000;
    const z = cloud[index + 2] / 24000;
    const rotatedZ = z * cosine - x * sine;
    const depth = rotatedZ * cPitch + y * sPitch;
    const front = (cloud[index + 5] * cosine - cloud[index + 3] * sine) / 24000;
    const light = Math.max(0, (front * .64 + cloud[index + 4] / 24000 * .35));
    const perspective = view.scale / (1 - depth * .17);
    const projectedX = view.x + (x * cosine + z * sine) * perspective + (x >= 0 ? spread : -spread);
    const projectedY = view.y - (y * cPitch - rotatedZ * sPitch) * perspective;
    const [sx, sy] = scatter.points[point % scatter.points.length];
    const dx = scatter.x + sx * scatter.scaleX;
    const dy = scatter.y + sy * scatter.scaleY;
    const screenX = dx + (projectedX - dx) * weight;
    const screenY = dy + (projectedY - dy) * weight;
    const brightness = front < -.15 ? .18 + Math.max(0, depth) * .12
      : .53 + light * .43 + Math.max(0, depth) * .13;
    const size = pixel * (.76 + light * .84 + (point % 9 === 0 ? .77 : 0));
    ctx.globalAlpha = brightness * fade;
    const fold = Math.sin(11 * x + 6 * y) + Math.sin(9 * z - 5 * y);
    ctx.fillStyle = colors[point % 17 === 0 ? 4 : light > .48 ? (fold > .45 ? 1 : 3) : fold > .8 ? 1 : point % 4];
    ctx.fillRect(screenX, screenY, size, point % 5 === 0 ? size * .52 : size);
  }
  ctx.globalAlpha = 1;
}
