import { Engraving, brass, copper, enamel, ink } from "./waterworksMetal";

const brickwork = (a: Engraving, w: number, h: number, hull: boolean) => {
  const { c } = a;
  const colors = hull
    ? ["#235558", "#214a4a", "#315d5b", "#274d4d"]
    : ["#975337", "#a65b3f", "#874b34", "#a06647"];
  a.plate(0, 0, w, h, hull ? "#497575" : "#bf8560");
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  for (let y = 0; y < h; y += 10) {
    for (let x = y % 20 === 0 ? -10 : 0; x < w; x += 22) {
      c.fillStyle = colors[Math.abs((x * 7 + y * 3) / 2) % 4]!;
      c.fillRect(x, y, 21, 9);
    }
  }
  c.restore();
};

const windowArch = (a: Engraving, x: number, y: number, w: number, h: number) => {
  const { c } = a;
  c.beginPath();
  c.roundRect(x, y, w, h, [w / 2, w / 2, 0, 0]);
  a.paint(a.ramp(x, y, 0, h, ["#ffdda3", "#a9cbc1", "#5a9593", "#32646a"]), ink, 5);
  c.save();
  c.clip();
  for (let i = 1; i < 4; i++) a.line(x + (w * i) / 4, y, x + (w * i) / 4, y + h, "#254447", 2);
  for (let t = y + w * 0.47; t < y + h; t += 16) a.line(x, t, x + w, t, "#27474a", 2.6);
  a.line(x, y + h, x + w * 0.65, y, "#ffffcc33", 7);
  c.restore();
  a.plate(x - 4, y + h - 2, w + 8, 6, "#8f8b6a", 1);
};

const backPanels = (a: Engraving, w: number, h: number) => {
  const sill = h * 0.53;
  if (h >= 85) {
    const n = Math.max(1, Math.floor(w / 62));
    const step = (w - 20) / n;
    for (let i = 0; i < n; i++) {
      const width = Math.min(step - 13, 52);
      if (width >= 18) windowArch(a, 10 + step * (i + 0.5) - width / 2, 13, width, sill - 13);
    }
  }
  a.plate(0, sill, w, h - sill, a.ramp(0, sill, 0, h - sill, ["#1a4b4b", "#285b5a", "#103639"]));
  for (let x = 14; x < w; x += 36) {
    a.line(x, sill, x, h, "#102f3277", 1.3);
    a.bolt(x + 4, sill + 9, 1.6);
    a.bolt(x + 4, h - 10, 1.6);
  }
  a.pipe(4, sill - 4, w - 8, 8, enamel);
};

const pump = (a: Engraving, x: number, y: number) => {
  a.pipe(x - 44, y + 5, 88, 11);
  a.plate(x - 23, y - 20, 46, 44, a.ramp(x - 23, y, 46, 0, enamel), 8);
  a.wheel(x, y, 20, brass);
  a.pipe(x + 23, y - 12, 10, 34, enamel);
  a.dial(x + 28, y - 12, 12);
};

/** Industrial glazing above the working floor, keeping the lane visually quiet. */
export const drawSection = (a: Engraving, w: number, h: number, hull: boolean, variant: number) => {
  const { c } = a;
  a.plate(-5, -5, w + 10, h + 10, ink, 3);
  brickwork(a, w, h, hull);
  backPanels(a, w, h);
  c.save();
  c.beginPath();
  c.rect(3, 3, w - 6, h - 6);
  c.clip();
  const factor = variant % 2 === 0 ? 0.28 : 0.72;
  if (h >= 87 && w >= 112) {
    const x = w * factor;
    a.pipe(x - 5, 0, 10, h - 23, copper);
    if (variant % 3 === 0) {
      a.tank(x - 20, h * 0.24, 40, h * 0.54);
      a.dial(x, h * 0.22, 13);
    } else pump(a, x, h * 0.52);
  }
  if (h >= 110 && w >= 206) {
    const x = w * (1.06 - factor);
    a.pipe(x - 8, 3, 16, h * 0.78, enamel);
    a.pipe(x + 10, 4, 7, h * 0.78, copper);
    a.wheel(x, h * 0.61, 15, copper);
  }
  c.fillStyle = a.ramp(0, 0, 0, h, ["#092c3244", "#0e30331a", "#0a2a3055"]);
  c.fillRect(0, 0, w, h);
  c.restore();
  for (const x of [4, w - 4]) {
    a.plate(x - 4, 0, 8, h, a.ramp(x - 4, 0, 8, 0, enamel), 0, 1.5);
    for (let p = 12; p < h; p += 29) a.bolt(x, p, 2);
  }
  a.plate(0, -5, w, 11, a.ramp(0, -5, 0, 11, enamel), 2);
  a.line(0, 4, w, 4, "#dcae61", 2);
  for (let x = 9; x < w - 4; x += 17) a.bolt(x, 0, 2);
};
