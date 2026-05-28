import config from "./config";

export function cellCenter(col: number, row: number, ox: number, oy: number): { x: number; y: number } {
  const { cellSize } = config.grid;
  return { x: ox + col * cellSize + cellSize / 2, y: oy + row * cellSize + cellSize / 2 };
}

export function gridOffset(canvasWidth: number, canvasHeight: number): { x: number; y: number } {
  const { cellSize, cols, rows } = config.grid;
  return {
    x: Math.floor((canvasWidth - cols * cellSize) / 2),
    y: Math.floor((canvasHeight - rows * cellSize) / 2),
  };
}

export function drawGrid(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
  const { cellSize, cols, rows } = config.grid;
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const gridWidth = cols * cellSize;
  const gridHeight = rows * cellSize;

  ctx.save();

  ctx.fillStyle = config.colors.gridOverlay;
  ctx.fillRect(ox, oy, gridWidth, gridHeight);

  ctx.strokeStyle = config.colors.gridLines;
  ctx.lineWidth = 1;

  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(ox + c * cellSize, oy);
    ctx.lineTo(ox + c * cellSize, oy + gridHeight);
    ctx.stroke();
  }

  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(ox, oy + r * cellSize);
    ctx.lineTo(ox + gridWidth, oy + r * cellSize);
    ctx.stroke();
  }

  ctx.restore();
}
