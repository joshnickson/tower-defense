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

// Deterministic per-cell pseudo-random ∈ [0, 1)
function cellHash(c: number, r: number): number {
  let h = (c | 0) * 374761393 + (r | 0) * 668265263;
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function drawGrid(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
  const { cellSize, cols, rows } = config.grid;
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const { grassLight, grassDark, grassDetail, grassMidDetail } = config.colors;

  ctx.save();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = ox + c * cellSize;
      const y = oy + r * cellSize;
      ctx.fillStyle = ((c + r) & 1) === 0 ? grassLight : grassDark;
      ctx.fillRect(x, y, cellSize, cellSize);

      const h = cellHash(c, r);
      if (h < 0.07) {
        // Tall grass tuft: three vertical blades
        ctx.fillStyle = grassDetail;
        ctx.fillRect(x + 5, y + 7, 2, 4);
        ctx.fillRect(x + 9, y + 6, 2, 5);
        ctx.fillRect(x + 7, y + 5, 2, 6);
      } else if (h < 0.18) {
        // Tiny grass speckle
        ctx.fillStyle = grassMidDetail;
        ctx.fillRect(x + 4, y + 8, 2, 2);
        ctx.fillRect(x + 10, y + 11, 2, 2);
      } else if (h < 0.24) {
        // Lone pebble
        ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
        ctx.fillRect(x + 8, y + 4, 2, 2);
      }
    }
  }

  ctx.restore();
}
