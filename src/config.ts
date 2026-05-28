import rawConfig from "./game.config.json";

export interface GameConfig {
  grid: {
    cellSize: number;
    cols: number;
    rows: number;
  };
  colors: {
    background: string;
    gridOverlay: string;
    gridLines: string;
    pathBorder: string;
    pathFill: string;
  };
  path: {
    pathWidth: number;
    waypoints: [number, number][];
  };
}

const config: GameConfig = rawConfig as unknown as GameConfig;
export default config;
