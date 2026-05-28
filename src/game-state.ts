import config from "./config";

export class GameState {
  money: number;
  baseHealth: number;
  maxBaseHealth: number;
  wave: number = 0;
  enemiesRemainingInWave: number = 0;
  waveTimer: number;
  private spawnTimer: number = 0;
  gameOver: boolean = false;

  constructor() {
    this.money = config.player.startingMoney;
    this.baseHealth = config.player.startingHealth;
    this.maxBaseHealth = config.player.startingHealth;
    this.waveTimer = config.waves.preparationTime;
  }

  get isPreparing(): boolean {
    return this.enemiesRemainingInWave === 0;
  }

  // Advances wave/spawn timers. Returns true if an enemy should spawn this frame.
  tick(dt: number): boolean {
    if (this.gameOver) return false;

    if (this.enemiesRemainingInWave > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.enemiesRemainingInWave--;
        this.spawnTimer = config.waves.spawnInterval;
        if (this.enemiesRemainingInWave === 0) {
          this.waveTimer = config.waves.interWaveTime;
        }
        return true;
      }
      return false;
    }

    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      this.wave++;
      this.enemiesRemainingInWave =
        config.waves.baseEnemyCount + (this.wave - 1) * config.waves.enemyCountIncrement;
      this.spawnTimer = 0;
    }
    return false;
  }

  canAfford(cost: number): boolean {
    return this.money >= cost;
  }

  spend(amount: number): void {
    this.money -= amount;
  }

  award(amount: number): void {
    this.money += amount;
  }

  damage(amount: number): void {
    this.baseHealth -= amount;
    if (this.baseHealth <= 0) {
      this.baseHealth = 0;
      this.gameOver = true;
    }
  }
}
