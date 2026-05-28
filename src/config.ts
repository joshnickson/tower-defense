import rawConfig from "./game.config.json";

export interface GameConfig {
  grid: {
    cellSize: number;
    cols: number;
    rows: number;
  };
  colors: {
    background: string;
    grassLight: string;
    grassDark: string;
    grassDetail: string;
    grassMidDetail: string;
    gridOverlay: string;
    gridLines: string;
    pathBorder: string;
    pathFill: string;
  };
  player: {
    startingMoney: number;
    startingHealth: number;
  };
  enemy: {
    speed: number;
    radius: number;
    hp: number;
    bounty: number;
    damage: number;
  };
  tower: {
    cost: number;
    range: number;
    fireRate: number;
    projectileDamage: number;
    projectileSpeed: number;
    projectileRadius: number;
  };
  waves: {
    preparationTime: number;
    interWaveTime: number;
    spawnInterval: number;
    baseEnemyCount: number;
    enemyCountIncrement: number;
  };
  path: {
    pathWidth: number;
    waypoints: [number, number][];
  };
}

const config: GameConfig = rawConfig as unknown as GameConfig;
export default config;
