import config from "./config";
import { drawGrid, gridOffset } from "./grid";
import { drawPath } from "./path";
import { Enemy } from "./enemy";
import { TowerData, buildPathCells, canPlace, drawTowers, drawHover } from "./tower";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let enemies: Enemy[] = [];
let spawnTimer = 0;
const SPAWN_INTERVAL = 2;

const towers: TowerData[] = [];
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
    towers.push(cell);
  }
});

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
  const { cols, rows } = config.grid;

  ctx.fillStyle = config.colors.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPath(ctx, canvas.width, canvas.height);
  drawTowers(ctx, towers, canvas.width, canvas.height);
  drawGrid(ctx, canvas.width, canvas.height);

  if (hoverCell) {
    const { col, row } = hoverCell;
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      drawHover(ctx, col, row, canPlace(col, row, pathCells, towers), canvas.width, canvas.height);
    }
  }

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
