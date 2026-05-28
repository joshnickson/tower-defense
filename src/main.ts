import config from "./config";
import { drawGrid, gridOffset } from "./grid";
import { drawPath } from "./path";
import { Enemy } from "./enemy";
import { Projectile } from "./projectile";
import { Tower, buildPathCells, canPlace, drawTowers, drawRangeCircle, drawHover } from "./tower";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let enemies: Enemy[] = [];
let spawnTimer = 0;
const SPAWN_INTERVAL = 2;

const towers: Tower[] = [];
const projectiles: Projectile[] = [];
const pathCells = buildPathCells();
let hoverCell: { col: number; row: number } | null = null;

function canvasToCell(x: number, y: number): { col: number; row: number } {
  const { x: ox, y: oy } = gridOffset(canvas.width, canvas.height);
  const { cellSize } = config.grid;
  return {
    col: Math.floor((x - ox) / cellSize),
    row: Math.floor((y - oy) / cellSize),
  };
}

canvas.addEventListener("mousemove", (e) => {
  hoverCell = canvasToCell(e.clientX, e.clientY);
});

canvas.addEventListener("mouseleave", () => {
  hoverCell = null;
});

canvas.addEventListener("click", (e) => {
  const cell = canvasToCell(e.clientX, e.clientY);
  if (canPlace(cell.col, cell.row, pathCells, towers)) {
    towers.push(new Tower(cell.col, cell.row));
  }
});

function resize(): void {
  const oldOffset = gridOffset(canvas.width, canvas.height);
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const newOffset = gridOffset(canvas.width, canvas.height);
  const dx = newOffset.x - oldOffset.x;
  const dy = newOffset.y - oldOffset.y;
  for (const e of enemies) e.resize(canvas.width, canvas.height);
  for (const p of projectiles) p.shift(dx, dy);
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

  for (const t of towers) {
    const p = t.update(dt, enemies, canvas.width, canvas.height);
    if (p) projectiles.push(p);
  }

  for (const p of projectiles) p.update(dt);

  // Remove finished projectiles and dead/done enemies
  for (let i = projectiles.length - 1; i >= 0; i--) {
    if (projectiles[i]!.done) projectiles.splice(i, 1);
  }
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (enemies[i]!.done) enemies.splice(i, 1);
  }
}

function draw(): void {
  const { cols, rows } = config.grid;

  ctx.fillStyle = config.colors.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPath(ctx, canvas.width, canvas.height);
  drawTowers(ctx, towers, canvas.width, canvas.height);
  drawGrid(ctx, canvas.width, canvas.height);

  // Range circle and hover — drawn after grid so they overlay grid lines
  if (hoverCell) {
    const { col, row } = hoverCell;
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      const hoveredTower = towers.find(t => t.col === col && t.row === row);
      if (hoveredTower) {
        drawRangeCircle(ctx, hoveredTower, canvas.width, canvas.height);
      } else {
        drawHover(ctx, col, row, canPlace(col, row, pathCells, towers), canvas.width, canvas.height);
      }
    }
  }

  for (const p of projectiles) p.draw(ctx);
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
