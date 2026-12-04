export type Point = readonly [number, number];
type Path = readonly Point[];

export const pieceCount = 480;

function line(points: Path): Point[] {
  return [...points];
}

function ellipse(x: number, y: number, rx: number, ry: number, from = 0, to = Math.PI * 2): Point[] {
  return Array.from({ length: 45 }, (_, index) => {
    const angle = from + (index / 44) * (to - from);
    return [x + Math.cos(angle) * rx, y + Math.sin(angle) * ry];
  });
}

function rectangle(x: number, y: number, width: number, height: number): Point[] {
  return line([[x, y], [x + width, y], [x + width, y + height], [x, y + height], [x, y]]);
}

function curve(points: Path): Point[] {
  const output: Point[] = [points[0]];
  for (let index = 0; index < points.length - 1; index++) {
    const a = points[Math.max(0, index - 1)];
    const b = points[index];
    const c = points[index + 1];
    const d = points[Math.min(points.length - 1, index + 2)];
    for (let step = 1; step <= 7; step++) {
      const t = step / 7;
      const coordinate = (axis: 0 | 1) =>
        .5 * ((2 * b[axis]) + (-a[axis] + c[axis]) * t
          + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t
          + (-a[axis] + 3 * b[axis] - 3 * c[axis] + d[axis]) * t * t * t);
      output.push([coordinate(0), coordinate(1)]);
    }
  }
  return output;
}

function fit(paths: Path[], ox: number, oy: number, sx = 1, sy = sx): Path[] {
  return paths.map(path => path.map(([x, y]) => [ox + x * sx, oy + y * sy]));
}

function spark(x: number, y: number, size: number): Path {
  return [
    [x, y - size], [x + size * .26, y - size * .25], [x + size, y],
    [x + size * .26, y + size * .25], [x, y + size], [x - size * .26, y + size * .25],
    [x - size, y], [x - size * .26, y - size * .25], [x, y - size],
  ];
}

const chat: Path[] = [
  line([[-.29, -.18], [.28, -.18], [.28, .12], [-.03, .12], [-.21, .28], [-.19, .12], [-.29, .12], [-.29, -.18]]),
  ellipse(-.13, -.03, .026, .025),
  ellipse(0, -.03, .026, .025),
  ellipse(.13, -.03, .026, .025),
];
const graph = [
  line([[-.27, -.21], [-.27, .24], [.29, .24]]),
  line([[-.2, .13], [-.075, -.07], [.045, .03], [.25, -.24]]),
  line([[.14, -.225], [.25, -.24], [.26, -.12]]),
];
const compass: Path[] = [
  ellipse(0, 0, .24, .24),
  line([[-.12, .13], [-.055, -.065], [.13, -.13], [.055, .065], [-.12, .13]]),
  line([[-.055, -.065], [.055, .065]]),
];
const journey: Path[] = [
  curve([[-.28, .15], [-.13, .15], [-.04, -.12], [.09, -.12], [.18, .095], [.28, .095]]),
  ellipse(-.28, .15, .045, .045), ellipse(-.04, -.12, .048, .048), ellipse(.28, .095, .045, .045),
];
const steps: Path[] = [
  line([[-.27, .2], [-.12, .2], [-.12, .08], [.02, .08], [.02, -.045], [.17, -.045]]),
  line([[.17, .01], [.17, -.28], [.29, -.28], [.25, -.23], [.17, -.23]]),
];
const app: Path[] = [
  rectangle(-.28, -.20, .56, .39),
  line([[-.28, -.10], [.28, -.10]]),
  line([[-.18, -.15], [-.15, -.15]]),
  spark(.06, .035, .086),
];
const funnel: Path[] = [
  [[-.25, -.17], [.25, -.17], [.07, .02], [.07, .19], [-.07, .13], [-.07, .02], [-.25, -.17]],
  [[-.14, -.085], [.14, -.085]],
];
const bulbIcon: Path[] = [
  curve([[-.09, .1], [-.17, -.015], [-.153, -.19], [0, -.27], [.153, -.19], [.17, -.015], [.09, .1]]),
  [[-.09, .1], [.09, .1], [.065, .19], [-.065, .19], [-.09, .1]],
  [[-.32, -.12], [-.23, -.1]], [[.22, -.1], [.31, -.12]], [[0, -.33], [0, -.41]],
];
const clickIcon: Path[] = [
  [[-.22, -.26], [.25, .04], [.04, .07], [-.03, .25], [-.22, -.26]],
  [[.02, -.29], [.10, -.36]], [[.18, -.17], [.3, -.2]],
];
export const origin: Path[] = [
  ...fit(chat, -.69, -.58, .42, .47),
  ...fit(compass, .72, -.59, .47, .49),
  ...fit(graph, -.76, -.17, .45, .50),
  ...fit(journey, .78, -.13, .43, .50),
  ...fit(steps, -.74, .24, .47, .48),
  ...fit(app, .72, .61, .51, .48),
  ...fit(funnel, -.73, .66, .40, .43),
  ...fit(bulbIcon, .74, .26, .39, .44),
  ...fit(clickIcon, -.52, -.84, .31, .39),
  ...fit([ellipse(0, 0, .11, .11), [[-.07, 0], [0, .06], [.10, -.08]]], .35, -.84, .58, .61),
  ...fit([[[-.05, -.24], [.13, -.24], [.03, -.04], [.21, -.04], [-.13, .27], [-.04, .04], [-.21, .04], [-.05, -.24]]], -.31, -.69, .40, .50),
  ...fit([rectangle(-.18, -.15, .36, .30), [[-.12, -.04], [0, .06], [.12, -.04]]], .52, -.39, .28, .38),
  ...fit([ellipse(0, 0, .12, .12), [[.08, .08], [.26, .25]]], -.92, -.65, .30, .43),
  ...fit([ellipse(-.1, 0, .12, .1), ellipse(.1, 0, .12, .1)], .91, .02, .31, .46),
  ...fit([curve([[-.25, .09], [-.12, -.08], [0, .08], [.14, -.12], [.27, -.03]])], -.54, .46, .36, .46),
  spark(.91, -.48, .052), spark(-.92, .46, .046), spark(.87, .43, .052),
  line([[-.94, -.36], [-.87, -.31], [-.82, -.35]]),
  line([[.85, -.32], [.9, -.31], [.95, -.36]]),
  line([[-.92, .24], [-.87, .32], [-.81, .27]]),
  line([[.84, .26], [.9, .31], [.94, .25]]),
  curve([[-.53, -.88], [-.5, -.69], [-.44, -.63]]),
  curve([[.46, -.64], [.53, -.73], [.56, -.89]]),
  ellipse(-.93, -.78, .022, .032), ellipse(.93, -.81, .024, .033),
  ellipse(-.91, .74, .022, .03), ellipse(.92, .59, .022, .03),
  spark(-.44, .41, .045), spark(.48, .49, .053),
  spark(-.28, -.9, .037), spark(.23, -.92, .037),
];

const hemisphere: Path[] = [
  curve([[.018, -.58], [.11, -.72], [.32, -.76], [.49, -.67], [.58, -.54],
    [.72, -.52], [.86, -.35], [.87, -.18], [.94, -.03], [.89, .16], [.81, .24],
    [.81, .42], [.67, .56], [.48, .59], [.33, .68], [.15, .58], [.06, .44],
    [.057, .25], [.035, .1], [.066, -.08], [.029, -.26], [.047, -.4], [.018, -.58]]),
  curve([[.34, -.67], [.25, -.53], [.26, -.37], [.39, -.28], [.55, -.33],
    [.63, -.22], [.56, -.12], [.36, -.12], [.29, .02], [.38, .15], [.56, .13],
    [.64, .27], [.48, .45], [.38, .42], [.29, .29], [.15, .34]]),
  curve([[.63, -.51], [.72, -.37], [.7, -.22], [.81, -.11], [.82, .02], [.66, .02], [.56, .13]]),
  curve([[.11, -.48], [.15, -.29], [.26, -.23], [.27, -.09], [.13, .01], [.16, .18], [.3, .18]]),
  curve([[.84, .19], [.71, .19], [.69, .33], [.7, .43], [.56, .49], [.54, .58]]),
];

const brain = [...fit(hemisphere, 0, 0, .84, .85), ...fit(hemisphere, 0, 0, -.84, .85)];
const openBrain = (left: number, right: number, scale: number, lift = 0) => [
  ...fit(hemisphere, right, lift, scale, .88),
  ...fit(hemisphere, left, lift, -scale, .88),
];

const decision: Path[] = [
  curve([[.82, -.58], [.53, -.47], [.31, -.38], [.03, -.35], [-.18, -.13],
    [-.45, .12], [-.66, .38], [-.75, .43], [-.67, .23], [-.55, .02], [-.47, -.12],
    [-.21, -.33], [.02, -.43], [.31, -.5], [.82, -.58]]),
  curve([[-.2, -.11], [-.36, .12], [-.33, .25], [-.23, .39], [-.1, .33], [-.18, .17], [-.08, .05],
    [.05, .08], [.09, .25], [-.02, .35], [.1, .41], [.32, .27], [.57, .03], [.82, -.36]]),
  ellipse(-.727, .573, .148, .037),
  ellipse(-.39, .573, .087, .021),
];

const charts: Path[] = [
  rectangle(-.88, -.62, .81, .53), rectangle(.07, -.62, .81, .53),
  rectangle(-.88, .06, .81, .53), rectangle(.07, .06, .81, .53),
  line([[-.76, -.23], [-.67, -.36], [-.53, -.31], [-.42, -.48], [-.3, -.34], [-.19, -.52]]),
  rectangle(.24, -.38, .11, .17), rectangle(.44, -.46, .11, .25), rectangle(.64, -.52, .11, .31),
  ellipse(-.48, .325, .24, .165, .12, 4.92), ellipse(-.48, .325, .24, .165, 5.16, 6.1),
  curve([[.18, .46], [.28, .30], [.41, .35], [.53, .2], [.66, .28], [.76, .16]]),
  ellipse(.28, .30, .031, .031), ellipse(.53, .2, .031, .031), ellipse(.76, .16, .031, .031),
];

const shelfY = .3;
export const marketShelf: Path = [[-.98, shelfY], [.98, shelfY]];
export const incumbentProducts: Path[] = [
  rectangle(.67, -.08, .19, .38),
  rectangle(.42, -.17, .19, .47),
  rectangle(-.62, -.12, .20, .42),
  rectangle(-.86, -.03, .18, .33),
];
export const featuredProduct: Path[] = [
  [[-.16, .30], [-.21, .22], [-.21, -.28], [-.115, -.37], [-.075, -.62],
    [.075, -.62], [.115, -.37], [.21, -.28], [.21, .22], [.16, .30], [-.16, .30]],
  [[-.12, .26], [-.145, .18], [-.145, -.24], [-.07, -.34], [-.05, -.54],
    [.04, -.54], [.09, -.33], [.145, -.24], [.145, .18], [.12, .26]],
  ellipse(0, -.025, .077, .087),
];
const marketGap = [marketShelf, ...incumbentProducts];

export const valueOffsets = [.71, .355, 0, -.355, -.71] as const;
const chain: Path[] = valueOffsets.flatMap((offset, index) => [
  ellipse(offset, 0, .22, .29, index % 2 ? .16 : .05, 6.08),
  ellipse(offset, 0, .153, .21, .08, 6.19),
  spark(offset, 0, .052),
]);

const bulb: Path[] = [
  curve([[.16, .37], [.21, .21], [.32, .05], [.39, -.13], [.37, -.34], [.24, -.53],
    [0, -.62], [-.24, -.53], [-.37, -.34], [-.39, -.13], [-.32, .05], [-.21, .21], [-.16, .37]]),
  rectangle(-.17, .35, .34, .19), line([[-.16, .45], [.16, .45]]),
  curve([[-.11, .55], [-.075, .65], [0, .68], [.075, .65], [.11, .55]]),
  line([[-.085, .33], [-.14, -.1], [0, .03], [.14, -.1], [.085, .33]]),
  line([[.50, -.33], [.65, -.45]]), line([[.53, -.13], [.76, -.13]]), line([[.48, .09], [.63, .2]]),
  line([[-.50, -.33], [-.65, -.45]]), line([[-.53, -.13], [-.76, -.13]]), line([[-.48, .09], [-.63, .2]]),
  line([[0, -.7], [0, -.85]]),
];

const product: Path[] = [
  rectangle(-.58, -.59, .55, 1.2),
  rectangle(-.27, -.53, .58, 1.22),
  rectangle(.035, -.45, .59, 1.24),
  ellipse(.34, .12, .13, .152),
  line([[-.34, -.25], [-.34, -.025], [-.09, .07], [.12, .07]]),
];

const artwork: Record<string, Path[]> = {
  hero: origin,
  experience: brain,
  insight: openBrain(-.32, .32, .52),
  behavior: decision,
  data: charts,
  marketing: marketGap,
  value: chain,
  lamp: bulb,
  product,
};

export function noise(index: number): number {
  const value = Math.sin((index + 1) * 73.294) * 12764.718;
  return value - Math.floor(value);
}

function sample(paths: Path[], count = pieceCount): Point[] {
  const segments = paths.flatMap(path => path.slice(1).map((point, index) => ({
    start: path[index],
    end: point,
    length: Math.hypot(point[0] - path[index][0], point[1] - path[index][1]),
  })));
  const totalLength = segments.reduce((sum, segment) => sum + segment.length, 0);
  let index = 0;
  let offset = 0;
  const points = Array.from({ length: count }, (_, piece): Point => {
    const position = ((piece + .4) / count) * totalLength;
    while (position > offset + segments[index].length && index < segments.length - 1) {
      offset += segments[index].length;
      index++;
    }
    const { start, end, length } = segments[index];
    const fraction = length === 0 ? 0 : (position - offset) / length;
    return [
      start[0] + (end[0] - start[0]) * fraction + (noise(piece + 20) - .5) * .019,
      start[1] + (end[1] - start[1]) * fraction + (noise(piece + 35) - .5) * .019,
    ];
  });
  return points.sort((a, b) => Math.round(a[0] * 8) - Math.round(b[0] * 8) || a[1] - b[1]);
}

export const heroScatter = sample(origin, 3600).map(([x, y], index): Point => {
  const drift = index % 3 === 0 ? .18 : .031;
  return [x + (noise(index + 92) - .5) * drift, y + (noise(index + 621) - .5) * drift];
});

export const shapes = Object.fromEntries(Object.entries(artwork).map(([key, paths]) => [key, sample(paths)]));
shapes.closing = Array.from({ length: pieceCount }, (_, index): Point => {
  const angle = (index / pieceCount) * Math.PI * 2 + noise(index + 900) * .18;
  const radius = .72 + noise(index + 402) * .29;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}).sort((a, b) => Math.round(a[0] * 8) - Math.round(b[0] * 8) || a[1] - b[1]);
