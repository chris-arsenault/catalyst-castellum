import { Engraving, brass, copper, enamel, ink, cream, blue } from "./waterworksMetal";

export const bogies = (a: Engraving, w: number, y: number) => {
  const { c } = a;
  c.save();
  c.translate(0, y);
  a.line(-24, 71, w + 24, 71, ink, 3);
  for (let p = 0; p < w; p += 22) a.line(p, 72, p - 12, 79, "#4a666068", 1.6);
  a.plate(6, -12, w - 12, 50, "#123438", 6);
  a.pipe(12, 20, w - 24, 16, copper);
  const count = Math.max(2, Math.floor(w / 226));
  for (let i = 0; i < count; i++) {
    const x = (w * (i + 0.5)) / count;
    a.plate(x - 96, 7, 192, 36, "#102d30", 10);
    for (const dx of [-61, 0, 61]) {
      a.wheel(x + dx, 42, 28, enamel);
      a.bolt(x + dx, 42, 5);
    }
    a.plate(x - 68, 45, 136, 9, a.ramp(x, 45, 0, 9, brass), 5);
    for (const dx of [-61, 61]) a.bolt(x + dx, 49, 4.5);
  }
  a.plate(-7, 2, w + 14, 17, a.ramp(0, 2, 0, 17, enamel), 3, 3);
  a.line(-4, 5, w + 4, 5, "#a6beb0", 1.3);
  for (let x = 4; x < w; x += 22) a.bolt(x, 11, 2.7);
  c.restore();
};

const stack = (a: Engraving, x: number, y: number, h: number) => {
  const { c } = a;
  c.save();
  c.translate(x, y);
  a.plate(-13, -h, 26, h, a.ramp(-13, 0, 26, 0, enamel), 4, 3);
  for (let p = 1; p < h; p += 30) a.plate(-14, -h + p, 28, 6, a.ramp(-14, 0, 28, 0, copper), 1);
  a.plate(-18, -h - 4, 36, 11, a.ramp(-18, 0, 36, 0, brass), 3);
  a.plate(-21, -16, 42, 16, a.ramp(-21, 0, 42, 0, copper), 4);
  c.translate(0, -h);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(-7 + i * 6, -8);
    c.bezierCurveTo(-29 + i * 8, -29, 18 + i * 11, -25, 24 + i * 12, -37);
    c.bezierCurveTo(43 + i * 11, -60, 67 + i * 11, -36, 94 + i * 19, -61);
    c.strokeStyle = "#39626366";
    c.lineWidth = 1.5;
    c.stroke();
  }
  c.restore();
};

const manifold = (a: Engraving, x: number, y: number, w: number, h: number) => {
  const { c } = a;
  c.save();
  c.translate(x, y);
  const size = Math.min(w * 0.43, h * 0.85);
  a.pipe(-w * 0.45, -12, w * 0.92, 13);
  for (const dx of [-1, 1]) {
    a.pipe(dx * size * 0.64 - 6, -h * 0.66, 12, h * 0.72, enamel);
    a.pipe(Math.min(0, dx * size * 0.64) - 6, -h * 0.66, size * 0.64 + 12, 12);
    a.wheel(dx * size * 0.64, -h * 0.35, 14, copper);
  }
  a.tank(-size / 2, -h, size, h);
  a.plate(
    -size * 0.18,
    -h * 1.23,
    size * 0.36,
    8,
    a.ramp(-size * 0.18, 0, size * 0.36, 0, brass),
    2
  );
  a.disc(0, -h * 0.28, size * 0.26, a.ramp(-size * 0.22, 0, size * 0.4, 0, enamel));
  a.dial(0, -h * 0.28, size * 0.21);
  c.restore();
};

const guardRail = (a: Engraving, x: number, y: number, w: number) => {
  for (let i = 0; i < w; i += 23) a.line(x + i, y - 24, x + i, y, ink, 2);
  a.line(x + w, y - 24, x + w, y, ink, 2);
  a.line(x, y - 24, x + w, y, ink, 3);
  a.line(x, y - 13, x + w, y, "#636f58", 1.5);
  a.plate(x - 4, y - 4, w + 8, 9, a.ramp(0, y - 4, 0, 9, enamel), 2);
};

const condenser = (a: Engraving, w: number) => {
  const size = Math.min(w * 0.66, 186);
  const x = w * 0.12;
  const mid = x + size * 0.5;
  for (const u of [x + 24, x + size - 24]) a.pipe(u - 11, -34, 22, 36, enamel);
  a.plate(x, -61, size, 48, a.ramp(x, -61, 0, 48, copper), 22, 3);
  a.plate(x + 14, -56, size - 28, 33, a.ramp(x, -56, 0, 33, enamel), 12);
  a.plate(x + 18, -46, size - 36, 18, a.ramp(x, -46, 0, 18, blue), 8);
  a.line(x + 24, -43, x + size - 24, -43, "#e1ffff", 2);
  for (const u of [x + 19, x + size - 19]) {
    a.plate(u - 5, -63, 10, 51, a.ramp(u, -63, 0, 51, brass), 3);
    a.bolt(u, -53);
    a.bolt(u, -22);
  }
  a.pipe(mid - 7, -55, 14, 53);
  a.dial(mid, -50, 18);
};

const pennant = (a: Engraving, mast: number) => {
  a.line(mast, 0, mast, -70, ink, 3);
  a.bolt(mast, -71, 4);
  const { c } = a;
  c.beginPath();
  c.moveTo(mast, -66);
  c.lineTo(mast + 40, -61);
  c.lineTo(mast, -49);
  c.closePath();
  a.paint("#e6502e", ink, 1.8);
  a.line(mast, -44, mast - 23, 0, ink, 1);
};

export const roofWorks = (
  a: Engraving,
  x: number,
  y: number,
  w: number,
  index: number,
  clearance: number
) => {
  const { c } = a;
  c.save();
  c.translate(x, y);
  guardRail(a, 4, -4, w - 8);
  if (w >= 110) {
    switch (index % 4) {
      case 0:
        condenser(a, w);
        break;
      case 1:
        stack(a, w * 0.27, 0, Math.min(clearance, 103));
        stack(a, w * 0.27 + 39, 0, Math.min(clearance * 0.8, 77));
        if (w > 264) manifold(a, w * 0.73, -3, w * 0.35, 46);
        break;
      case 2:
        manifold(a, w * 0.66, -3, w * 0.61, Math.min(55, clearance * 0.7));
        if (w >= 152) pennant(a, w * 0.12);
        break;
      case 3:
        a.pipe(9, -20, w * 0.75, 15);
        a.wheel(w * 0.3, -26, 25, brass);
        a.wheel(w * 0.59, -19, 17, copper);
        break;
    }
    if (index % 4 === 0 && w >= 180) pennant(a, w * 0.86);
  }
  c.restore();
};

export const crown = (a: Engraving, x: number, y: number, w: number) => {
  const { c } = a;
  c.save();
  c.translate(x, y);
  for (const dx of [-1, 1]) {
    a.pipe(w / 2 + dx * w * 0.28 - 9, -18, 18, 88, enamel);
    a.plate(
      w / 2 + dx * w * 0.28 - 17,
      -30,
      34,
      34,
      a.ramp(w / 2 + dx * w * 0.28 - 17, 0, 34, 0, copper),
      12
    );
  }
  a.pipe(w * 0.18, 11, w * 0.64, 21, brass);
  manifold(a, w / 2, 12, w * 0.62, 94);
  stack(a, w * 0.19, 24, 107);
  a.wheel(w * 0.77, 1, 22, brass);
  a.line(w * 0.78, -24, w * 0.78, -86, ink, 3);
  a.line(w * 0.72, -71, w * 0.84, -71, ink, 2);
  a.bolt(w * 0.78, -86, 4);
  a.plate(w * 0.13, 19, w * 0.74, 12, a.ramp(0, 19, 0, 12, enamel), 3);
  a.line(w * 0.13, 19, w * 0.87, 19, cream, 1);
  c.restore();
};

export const intake = (a: Engraving, y: number) => {
  const { c } = a;
  c.save();
  c.translate(-17, y);
  a.pipe(-11, -83, 22, 85, enamel);
  a.pipe(-10, -10, 36, 20, copper);
  a.plate(-11, -11, 23, 22, a.ramp(-11, 0, 23, 0, copper), 8);
  a.plate(-13, -82, 26, 12, a.ramp(-13, 0, 26, 0, brass), 2);
  a.plate(-6, -63, 12, 40, a.ramp(-6, 0, 12, 0, blue), 3);
  a.wheel(0, -32, 13, copper);
  c.beginPath();
  c.moveTo(-5, -6);
  c.lineTo(7, 0);
  c.lineTo(-5, 6);
  c.closePath();
  a.paint(cream, ink, 1.5);
  c.restore();
};
