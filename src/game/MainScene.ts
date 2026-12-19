import Phaser from "phaser";
import {
  ALL_ITEMS,
  EQUIPMENT,
  INGREDIENTS,
  LEVEL_1_ORDERS,
  getRecipe,
  type ItemId,
  type OrderConfig,
} from "@/lib/game-data";

export interface ActiveOrder extends OrderConfig {
  recipeName: string;
}

export interface Score {
  correct: number;
  failed: number;
}

const TOTAL_ORDERS = LEVEL_1_ORDERS.length;

export class MainScene extends Phaser.Scene {
  private sequence: ItemId[] = [];
  private pendingOrders: Array<OrderConfig & { started: boolean }> = [];
  private queue: OrderConfig[] = [];
  private score: Score = { correct: 0, failed: 0 };
  private servedCount = 0;
  private elapsedSeconds = 0;
  private clockEvent?: Phaser.Time.TimerEvent;
  private bridge: Phaser.Events.EventEmitter;

  // `this.events` (Phaser.Scene systems events) only exists once the Scene Manager
  // boots the scene, which happens async after `new Phaser.Game()` returns — so React
  // can't attach listeners to it in time. The bridge is created by the caller instead.
  constructor(bridge: Phaser.Events.EventEmitter) {
    super("main");
    this.bridge = bridge;
  }

  create() {
    this.pendingOrders = LEVEL_1_ORDERS.map((o) => ({ ...o, started: false }));
    this.sequence = [];
    this.queue = [];
    this.score = { correct: 0, failed: 0 };
    this.servedCount = 0;
    this.elapsedSeconds = 0;

    const { width } = this.scale;
    const rowY = { equipment: 120, ingredients: 220 };
    this.layoutRow(EQUIPMENT.map((i) => i.id), rowY.equipment, width);
    this.layoutRow(INGREDIENTS.map((i) => i.id), rowY.ingredients, width);

    this.clockEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => this.tick(),
    });
  }

  private layoutRow(ids: ItemId[], y: number, width: number) {
    const spacing = width / (ids.length + 1);
    ids.forEach((id, i) => {
      const item = ALL_ITEMS.find((it) => it.id === id)!;
      const x = spacing * (i + 1);
      const text = this.add
        .text(x, y, item.glyph, { fontSize: "48px" })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });
      text.on("pointerdown", () => this.clickItem(id, text));
    });
  }

  private clickItem(id: ItemId, target: Phaser.GameObjects.Text) {
    this.sequence.push(id);
    this.tweens.add({
      targets: target,
      scale: { from: 1, to: 1.3 },
      yoyo: true,
      duration: 120,
    });
    this.bridge.emit("sequenceChange", [...this.sequence]);
  }

  resetSequence() {
    this.sequence = [];
    this.bridge.emit("sequenceChange", []);
  }

  private tick() {
    this.elapsedSeconds += 1;
    for (const order of this.pendingOrders) {
      if (!order.started && order.startAtSeconds <= this.elapsedSeconds) {
        order.started = true;
        this.queue.push({ recipeId: order.recipeId, startAtSeconds: order.startAtSeconds });
      }
    }
    this.emitQueueChange();
  }

  private emitQueueChange() {
    const active: ActiveOrder[] = this.queue.map((o) => ({
      ...o,
      recipeName: getRecipe(o.recipeId).name,
    }));
    this.bridge.emit("queueChange", active);
  }

  serve() {
    if (this.queue.length === 0) return;
    const order = this.queue.shift()!;
    const recipe = getRecipe(order.recipeId);
    const correct =
      this.sequence.length === recipe.steps.length &&
      this.sequence.every((step, i) => step === recipe.steps[i]);

    if (correct) this.score.correct += 1;
    else this.score.failed += 1;
    this.servedCount += 1;
    this.sequence = [];

    this.showResultFx(correct);
    this.bridge.emit("sequenceChange", []);
    this.bridge.emit("result", { correct, score: { ...this.score } });
    this.emitQueueChange();

    if (this.servedCount >= TOTAL_ORDERS) {
      this.clockEvent?.remove();
      this.bridge.emit("finish", { ...this.score });
    }
  }

  private showResultFx(correct: boolean) {
    const { width, height } = this.scale;
    const fx = this.add
      .text(width / 2, height / 2, correct ? "✅" : "❌", { fontSize: "96px" })
      .setOrigin(0.5)
      .setScale(0);
    this.tweens.add({
      targets: fx,
      scale: 1,
      duration: 200,
      ease: "Back.Out",
      yoyo: true,
      hold: 500,
      onComplete: () => fx.destroy(),
    });
  }
}
