const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

canvas.width = 800;
canvas.height = 600;

ctx.fillStyle = "#1a1a2e";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = "#e0e0e0";
ctx.font = "24px monospace";
ctx.textAlign = "center";
ctx.fillText("Tower Defense", canvas.width / 2, canvas.height / 2);
