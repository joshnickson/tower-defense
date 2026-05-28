import config from "./config";
import { GameState } from "./game-state";

const FONT_FAMILY = '"Press Start 2P", "Courier New", monospace';

// Pokemon-style dialogue box: white outer rim, navy thick border, cream interior.
function drawDialogueBox(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number
): void {
  // White outer rim
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  // Navy border
  ctx.fillStyle = "#2851a3";
  ctx.fillRect(x, y, w, h);
  // Cream interior
  ctx.fillStyle = "#f8f8e8";
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
  // Inner thin navy line
  ctx.strokeStyle = "#2851a3";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 7.5, y + 7.5, w - 15, h - 15);
}

export function drawUI(
  ctx: CanvasRenderingContext2D,
  gs: GameState,
  canvasWidth: number = ctx.canvas.width,
  canvasHeight: number = ctx.canvas.height
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const x = 14, y = 14, w = 250;
  const h = gs.isPreparing && !gs.gameOver ? 130 : 110;

  drawDialogueBox(ctx, x, y, w, h);

  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  // Money
  ctx.font = `13px ${FONT_FAMILY}`;
  ctx.fillStyle = "#b88828";
  ctx.fillText(`$${gs.money}`, x + 16, y + 18);

  // HP
  ctx.font = `11px ${FONT_FAMILY}`;
  ctx.fillStyle = "#a02828";
  ctx.fillText(`HP ${gs.baseHealth}/${gs.maxBaseHealth}`, x + 16, y + 42);

  // Wave
  ctx.fillStyle = "#202858";
  ctx.fillText(`Wave ${gs.wave}`, x + 16, y + 64);

  // Next wave countdown during prep
  if (gs.isPreparing && !gs.gameOver) {
    ctx.font = `9px ${FONT_FAMILY}`;
    ctx.fillStyle = "#3868c0";
    ctx.fillText(`Next: ${gs.waveTimer.toFixed(1)}s`, x + 16, y + 90);
  }

  // Tower cost hint (top-right of box)
  ctx.font = `9px ${FONT_FAMILY}`;
  ctx.fillStyle = "#606060";
  ctx.textAlign = "right";
  ctx.fillText(`Castle $${config.tower.cost}`, x + w - 16, y + 20);

  ctx.restore();

  if (gs.gameOver) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const cw = canvasWidth, ch = canvasHeight;
    const bw = 480, bh = 180;
    const bx = Math.floor((cw - bw) / 2);
    const by = Math.floor((ch - bh) / 2);
    drawDialogueBox(ctx, bx, by, bw, bh);

    ctx.fillStyle = "#a02828";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `28px ${FONT_FAMILY}`;
    ctx.fillText("GAME OVER", cw / 2, by + 65);

    ctx.fillStyle = "#202858";
    ctx.font = `12px ${FONT_FAMILY}`;
    ctx.fillText(`You survived ${gs.wave} waves`, cw / 2, by + 120);
    ctx.restore();
  }
}
