import config from "./config";
import { GameState } from "./game-state";

export function drawUI(ctx: CanvasRenderingContext2D, gs: GameState): void {
  ctx.save();

  const panelW = 220;
  const panelH = gs.isPreparing && !gs.gameOver ? 120 : 100;
  ctx.fillStyle = "rgba(20, 30, 40, 0.75)";
  ctx.fillRect(12, 12, panelW, panelH);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 1;
  ctx.strokeRect(12.5, 12.5, panelW, panelH);

  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  ctx.font = "bold 18px sans-serif";
  ctx.fillStyle = "#f0c040";
  ctx.fillText(`$ ${gs.money}`, 24, 22);

  ctx.font = "16px sans-serif";
  ctx.fillStyle = "#ff8080";
  ctx.fillText(`HP: ${gs.baseHealth} / ${gs.maxBaseHealth}`, 24, 48);

  ctx.fillStyle = "#cccccc";
  ctx.fillText(`Wave: ${gs.wave}`, 24, 72);

  if (gs.isPreparing && !gs.gameOver) {
    ctx.fillStyle = "#80c0ff";
    ctx.font = "14px sans-serif";
    ctx.fillText(`Next wave in ${gs.waveTimer.toFixed(1)}s`, 24, 96);
  }

  ctx.font = "12px sans-serif";
  ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
  ctx.fillText(`Tower: $${config.tower.cost}`, 140, 24);

  if (gs.gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 64px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GAME OVER", ctx.canvas.width / 2, ctx.canvas.height / 2 - 30);
    ctx.font = "24px sans-serif";
    ctx.fillText(`You survived ${gs.wave} waves`, ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);
  }

  ctx.restore();
}
