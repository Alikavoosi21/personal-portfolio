type CameraPose = {
  x: number;
  y: number;
  zoom: number;
  pitch: number;
  roll: number;
};

export function ease(start: number, end: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function mix(a: number, b: number, value: number): number {
  return a + (b - a) * value;
}

export function cameraPose(
  from: string, to: string, progress: number, scene: { value: number; behavior: number }, compact: boolean, still: boolean,
): CameraPose {
  const pose = { x: 0, y: 0, zoom: 1, pitch: 1, roll: 0 };
  if (still) return pose;
  const approach = ease(.06, .46, progress);
  const settle = 1 - ease(.55, 1, progress);
  const excursion = approach * settle;

  if (from === "experience" && to === "insight") {
    pose.zoom += .58 * excursion;
    pose.y -= .11 * excursion;
  } else if (to === "behavior" && from !== to) {
    const tracking = ease(.25, .72, progress);
    pose.x += mix(.25, .13, tracking) * excursion;
    pose.y -= .14 * excursion;
    pose.zoom += .29 * excursion;
  } else if (to === "data" && from !== to) {
    const pullback = ease(.43, .95, progress);
    const close = ease(.17, .46, progress) * (1 - pullback);
    pose.x -= .28 * close;
    pose.y += .24 * close;
    pose.zoom += .92 * close;
  } else if (to === "marketing" && from !== to) {
    pose.x -= mix(.35, .035, ease(.2, .82, progress)) * excursion;
    pose.pitch -= .13 * excursion;
    pose.zoom += .13 * excursion;
  } else if (from === "marketing" && to === "lamp") {
    const relay = ease(.03, .36, progress) * (1 - ease(.43, .93, progress));
    pose.x += .24 * relay;
    pose.y += .16 * relay;
    pose.zoom += .23 * relay;
  } else if (from === "lamp" && to === "product") {
    const move = ease(.08, .44, progress) * (1 - ease(.52, 1, progress));
    pose.y -= .52 * move;
    pose.x += .18 * move;
    pose.roll -= .12 * move;
    pose.zoom += .35 * move;
  } else if (from === "product" && to === "closing") {
    const detail = ease(.02, .22, progress) * (1 - ease(.3, .58, progress));
    pose.x += .14 * detail;
    pose.y -= .15 * detail;
    pose.zoom += .13 * detail;
  }

  if (from === "value" || to === "value") {
    const follow = ease(0, .22, scene.value) * (1 - ease(.66, 1, scene.value));
    pose.zoom += .17 * follow;
  }
  if (from === "behavior" || to === "behavior") {
    const fingertip = ease(.27, .58, scene.behavior) * (1 - ease(.66, .96, scene.behavior));
    pose.zoom += .22 * fingertip;
    pose.x += .19 * fingertip;
    pose.y -= .11 * fingertip;
  }

  if (compact) {
    pose.x *= .41;
    pose.y *= .45;
    pose.zoom = mix(1, pose.zoom, .54);
    pose.pitch = mix(1, pose.pitch, .7);
    pose.roll *= .66;
  }

  return pose;
}
