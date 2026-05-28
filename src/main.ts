import config from "./config";
import { drawGrid, gridOffset } from "./grid";
import { drawPath } from "./path";
import { Enemy } from "./enemy";
import { Projectile } from "./projectile";
import { Tower, buildPathCells, canPlace, drawTowers, drawRangeCircle, drawHover } from "./tower";
import { GameState } from "./game-state";
import { drawUI } from "./ui";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
ctx.imageSmoothingEnabled = false;

const offCanvas = document.createElement("canvas");
const offCtx = offCanvas.getContext("2d")!;
offCtx.imageSmoothingEnabled = false;

let pixelSize = 4;

const enemies: Enemy[] = [];
const towers: Tower[] = [];
const projectiles: Projectile[] = [];
const pathCells = buildPathCells();
const gameState = new GameState();
let hoverCell: { col: number; row: number } | null = null;

const pixelSlider = document.getElementById("pixel-size") as HTMLInputElement;
const pixelSizeVal = document.getElementById("pixel-size-val") as HTMLSpanElement;
pixelSlider.addEventListener("input", () => {
  pixelSize = parseInt(pixelSlider.value);
  pixelSizeVal.textContent = String(pixelSize);
  resize();
});

function canvasToCell(x: number, y: number): { col: number; row: number } {
  const { x: ox, y: oy } = gridOffset(offCanvas.width, offCanvas.height);
  const { cellSize } = config.grid;
  return {
    col: Math.floor((x / pixelSize - ox) / cellSize),
    row: Math.floor((y / pixelSize - oy) / cellSize),
  };
}

canvas.addEventListener("mousemove", (e) => {
  hoverCell = canvasToCell(e.clientX, e.clientY);
});

canvas.addEventListener("mouseleave", () => {
  hoverCell = null;
});

canvas.addEventListener("click", (e) => {
  if (gameState.gameOver) return;
  const cell = canvasToCell(e.clientX, e.clientY);
  if (
    canPlace(cell.col, cell.row, pathCells, towers) &&
    gameState.canAfford(config.tower.cost)
  ) {
    gameState.spend(config.tower.cost);
    towers.push(new Tower(cell.col, cell.row));
  }
});

function resize(): void {
  const oldOffset = gridOffset(
    offCanvas.width || window.innerWidth,
    offCanvas.height || window.innerHeight
  );
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  offCanvas.width = Math.max(1, Math.floor(window.innerWidth / pixelSize));
  offCanvas.height = Math.max(1, Math.floor(window.innerHeight / pixelSize));
  offCtx.imageSmoothingEnabled = false;
  const newOffset = gridOffset(offCanvas.width, offCanvas.height);
  const dx = newOffset.x - oldOffset.x;
  const dy = newOffset.y - oldOffset.y;
  for (const e of enemies) e.resize(offCanvas.width, offCanvas.height);
  for (const p of projectiles) p.shift(dx, dy);
}

window.addEventListener("resize", resize);
resize();

function update(dt: number): void {
  if (gameState.tick(dt)) {
    enemies.push(new Enemy(offCanvas.width, offCanvas.height));
  }

  for (const e of enemies) e.update(dt);

  for (const t of towers) {
    const p = t.update(dt, enemies, offCanvas.width, offCanvas.height);
    if (p) projectiles.push(p);
  }

  for (const p of projectiles) p.update(dt);

  for (let i = projectiles.length - 1; i >= 0; i--) {
    if (projectiles[i]!.done) projectiles.splice(i, 1);
  }
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i]!;
    if (e.done) {
      if (e.reachedEnd) gameState.damage(config.enemy.damage);
      else gameState.award(config.enemy.bounty);
      enemies.splice(i, 1);
    }
  }
}

function draw(): void {
  const { cols, rows } = config.grid;
  const ow = offCanvas.width;
  const oh = offCanvas.height;

  offCtx.fillStyle = config.colors.background;
  offCtx.fillRect(0, 0, ow, oh);

  drawGrid(offCtx, ow, oh);
  drawPath(offCtx, ow, oh);
  drawTowers(offCtx, towers, ow, oh);

  if (hoverCell && !gameState.gameOver) {
    const { col, row } = hoverCell;
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      const hoveredTower = towers.find(t => Math.abs(t.col - col) <= 1 && Math.abs(t.row - row) <= 1);
      if (hoveredTower) {
        drawRangeCircle(offCtx, hoveredTower, ow, oh);
      } else {
        const placeable = canPlace(col, row, pathCells, towers);
        const affordable = gameState.canAfford(config.tower.cost);
        drawHover(offCtx, col, row, placeable && affordable, ow, oh);
      }
    }
  }

  for (const p of projectiles) p.draw(offCtx);
  for (const e of enemies) e.draw(offCtx);

  drawUI(offCtx, gameState);

  // Scale offscreen canvas to main canvas — imageSmoothingEnabled=false gives the blocky pixel look
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(offCanvas, 0, 0, canvas.width, canvas.height);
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
