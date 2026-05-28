import config from "./config";
import { buildPathPolyline, positionAtDistance, PathPolyline } from "./path-curve";

export class Enemy {
  x: number;
  y: number;
  done: boolean = false;
  reachedEnd: boolean = false;
  hp: number;

  private polyline: PathPolyline;
  private distTraveled: number = 0;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.polyline = buildPathPolyline(canvasWidth, canvasHeight);
    this.x = this.polyline.points[0]!.x;
    this.y = this.polyline.points[0]!.y;
    this.hp = config.enemy.hp;
  }

  get progress(): number {
    return this.distTraveled;
  }

  takeDamage(amount: number): void {
    this.hp -= amount;
    if (this.hp <= 0) this.done = true;
  }

  resize(canvasWidth: number, canvasHeight: number): void {
    if (this.done) return;
    this.polyline = buildPathPolyline(canvasWidth, canvasHeight);
    const pos = positionAtDistance(this.polyline, this.distTraveled);
    this.x = pos.x;
    this.y = pos.y;
  }

  update(dt: number): void {
    if (this.done) return;
    this.distTraveled += config.enemy.speed * dt;
    if (this.distTraveled >= this.polyline.totalLength) {
      this.done = true;
      this.reachedEnd = true;
      return;
    }
    const pos = positionAtDistance(this.polyline, this.distTraveled);
    this.x = pos.x;
    this.y = pos.y;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.done) return;
    const x = Math.round(this.x);
    const y = Math.round(this.y);

    ctx.save();

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.beginPath();
    ctx.ellipse(x, y + 15, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body outline (darker)
    ctx.fillStyle = "#3c2a55";
    ctx.beginPath();
    ctx.ellipse(x, y, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body main (purple)
    ctx.fillStyle = "#7a5aa8";
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Belly highlight
    ctx.fillStyle = "#b89cda";
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears (pointy triangles)
    ctx.fillStyle = "#3c2a55";
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 10);
    ctx.lineTo(x - 8, y - 18);
    ctx.lineTo(x - 5, y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 10);
    ctx.lineTo(x + 8, y - 18);
    ctx.lineTo(x + 13, y - 10);
    ctx.closePath();
    ctx.fill();

    // Eyes (white sclera then black pupil)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - 8, y - 5, 5, 5);
    ctx.fillRect(x + 3, y - 5, 5, 5);
    ctx.fillStyle = "#000000";
    ctx.fillRect(x - 6, y - 3, 3, 3);
    ctx.fillRect(x + 5, y - 3, 3, 3);

    // HP bar above
    const hpRatio = Math.max(0, this.hp / config.enemy.hp);
    if (hpRatio < 1) {
      ctx.fillStyle = "#202020";
      ctx.fillRect(x - 18, y - 28, 36, 6);
      ctx.fillStyle = hpRatio > 0.5 ? "#5ad05a" : hpRatio > 0.25 ? "#f0c040" : "#e04040";
      ctx.fillRect(x - 16, y - 26, Math.round(32 * hpRatio), 4);
    }

    ctx.restore();
  }
}
