import config from "./config";
import { drawGrid } from "./grid";
import { drawPath } from "./path";
import { Enemy } from "./enemy";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let enemies: Enemy[] = [];
let spawnTimer = 0;
const SPAWN_INTERVAL = 2;

function resize(): void {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  for (const e of enemies) e.resize(canvas.width, canvas.height);
}

window.addEventListener("resize", resize);
resize();

function update(dt: number): void {
  spawnTimer += dt;
  if (spawnTimer >= SPAWN_INTERVAL) {
    spawnTimer -= SPAWN_INTERVAL;
    enemies.push(new Enemy(canvas.width, canvas.height));
  }
  for (const e of enemies) e.update(dt);
  enemies = enemies.filter(e => !e.done);
}

function draw(): void {
  ctx.fillStyle = config.colors.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPath(ctx, canvas.width, canvas.height);
  drawGrid(ctx, canvas.width, canvas.height);
  for (const e of enemies) e.draw(ctx);
}

let lastTime = 0;

function loop(timestamp: number): void {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  requestAnimationFrame(loop);
});
