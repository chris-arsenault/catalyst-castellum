// Palette and small-scale details shared by the ironwork and room sections.
export const ink = "#102f32";
export const cream = "#f7e9ba";
export const brass = ["#754421", "#d5a44c", "#ffe297", "#be8136", "#6a3e26"];
export const copper = ["#692f23", "#bb5731", "#f49451", "#b55834", "#693028"];
export const enamel = ["#113e45", "#28636a", "#5caca0", "#277879", "#124446", "#0d3336"];
export const blue = ["#076075", "#2bb8ca", "#b4ece0", "#36acbe", "#126777"];
type Pigment = string | CanvasGradient;

export class Engraving {
  constructor(readonly c: CanvasRenderingContext2D) {}
  ramp(x: number, y: number, w: number, h: number, colors: string[]) {
    const grad = this.c.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color));
    return grad;
  }
  paint(fill: Pigment, stroke = ink, width = 2) {
    const { c } = this;
    c.fillStyle = fill;
    c.fill();
    if (width > 0) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  plate(x: number, y: number, w: number, h: number, fill: Pigment, r = 0, edge = 2) {
    this.c.beginPath();
    this.c.roundRect(x, y, w, h, r);
    this.paint(fill, ink, edge);
  }
  disc(x: number, y: number, r: number, fill: Pigment, edge = 2) {
    this.c.beginPath();
    this.c.arc(x, y, r, 0, Math.PI * 2);
    this.paint(fill, ink, edge);
  }
  line(x: number, y: number, u: number, v: number, color: string, width = 2) {
    const { c } = this;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  bolt(x: number, y: number, r = 2.5) {
    this.disc(x, y, r, "#be944f", 1.3);
    this.disc(x - r * 0.2, y - r * 0.3, r * 0.46, cream, 0);
  }
  pipe(x: number, y: number, w: number, h: number, colors: string[] = copper) {
    const horizontal = w > h;
    this.plate(x, y, w, h, this.ramp(x, y, horizontal ? 0 : w, horizontal ? h : 0, colors), 2);
    const bands = horizontal ? [x + 6, x + w - 9] : [y + 6, y + h - 9];
    for (const p of bands) {
      if (horizontal) this.plate(p, y - 2, 4, h + 4, this.ramp(p, y, 0, h, brass), 1, 1.4);
      else this.plate(x - 2, p, w + 4, 4, this.ramp(x, p, w, 0, brass), 1, 1.4);
    }
  }
  wheel(x: number, y: number, r: number, colors = brass) {
    const { c } = this;
    this.disc(x, y, r, this.ramp(x, y - r, 0, r * 2, colors), 3);
    this.disc(x, y, r * 0.78, "#153a3c");
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      this.line(0, 0, r * 0.79, 0, colors[1]!, r * 0.15);
      this.line(0, -1, r * 0.79, -1, colors[2]!, 1.3);
      this.bolt(r * 0.9, 0, r * 0.058);
    }
    c.restore();
    this.disc(x, y, r * 0.32, this.ramp(x - r * 0.3, y, r * 0.6, 0, brass));
    this.disc(x, y, r * 0.13, ink, 0);
  }
  dial(x: number, y: number, r: number) {
    const { c } = this;
    this.disc(x, y, r, this.ramp(x, y - r, 0, r * 2, brass));
    this.disc(x, y, r * 0.78, cream, 1.5);
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.8 + i * 0.14);
      this.line(
        Math.cos(a) * r * 0.55,
        Math.sin(a) * r * 0.55,
        Math.cos(a) * r * 0.7,
        Math.sin(a) * r * 0.7,
        i >= 8 ? "#b8482d" : ink,
        1.7
      );
    }
    this.line(-r * 0.18, r * 0.22, r * 0.38, -r * 0.5, "#b33124", 2.6);
    this.bolt(0, 0);
    c.restore();
  }
  tank(x: number, y: number, w: number, h: number) {
    const { c } = this;
    c.beginPath();
    c.ellipse(x + w / 2, y, w / 2, h * 0.24, 0, 0, Math.PI * 2);
    this.paint(this.ramp(x, y, w, 0, copper));
    this.plate(x, y, w, h, this.ramp(x, y, w, 0, enamel), 5, 3);
    this.plate(x + 6, y + 11, w - 12, h - 22, "#153e44", 5);
    this.plate(
      x + 8,
      y + h * 0.44,
      w - 16,
      h * 0.56 - 14,
      this.ramp(x + 8, y, w - 16, 0, blue),
      2,
      0
    );
    this.line(x + 8, y + h * 0.44, x + w - 8, y + h * 0.44, "#acfff0", 2);
    this.line(x + w * 0.22, y + 14, x + w * 0.22, y + h - 14, "#eaffea6e", 4);
    for (let d = 16; d < h - 12; d += 7) this.line(x + w - 9, y + d, x + w - 16, y + d, cream, 1.4);
    for (const p of [y, y + h - 7]) {
      this.plate(x - 4, p, w + 8, 8, this.ramp(x - 4, p, w + 8, 0, brass), 2);
      for (let i = 5; i < w; i += 13) this.bolt(x + i, p + 4, 1.8);
    }
  }
}
