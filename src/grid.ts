export const CELL_SIZE = 16;
export const GRID_COLS = 96;
export const GRID_ROWS = 48;

export const GRID_WIDTH = GRID_COLS * CELL_SIZE;
export const GRID_HEIGHT = GRID_ROWS * CELL_SIZE;

export function gridOffset(
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: Math.floor((canvasWidth - GRID_WIDTH) / 2),
    y: Math.floor((canvasHeight - GRID_HEIGHT) / 2),
  };
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);

  ctx.save();

  // Slightly darker background so the grid area stands out from the window
  ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
  ctx.fillRect(ox, oy, GRID_WIDTH, GRID_HEIGHT);

  ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
  ctx.lineWidth = 1;

  for (let c = 0; c <= GRID_COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(ox + c * CELL_SIZE, oy);
    ctx.lineTo(ox + c * CELL_SIZE, oy + GRID_HEIGHT);
    ctx.stroke();
  }

  for (let r = 0; r <= GRID_ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(ox, oy + r * CELL_SIZE);
    ctx.lineTo(ox + GRID_WIDTH, oy + r * CELL_SIZE);
    ctx.stroke();
  }

  ctx.restore();
}
