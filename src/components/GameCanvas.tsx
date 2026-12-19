"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import Phaser from "phaser";
import { MainScene, type ActiveOrder, type Score } from "@/game/MainScene";
import type { ItemId } from "@/lib/game-data";

export interface GameCanvasHandle {
  serve: () => void;
  reset: () => void;
}

export interface ResultEvent {
  correct: boolean;
  score: Score;
}

interface GameCanvasProps {
  onSequenceChange: (sequence: ItemId[]) => void;
  onQueueChange: (queue: ActiveOrder[]) => void;
  onResult: (result: ResultEvent) => void;
  onFinish: (score: Score) => void;
}

const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(function GameCanvas(
  { onSequenceChange, onQueueChange, onResult, onFinish },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MainScene | null>(null);

  // keep latest callbacks available to the Phaser listeners registered once on mount
  const callbacksRef = useRef({ onSequenceChange, onQueueChange, onResult, onFinish });
  callbacksRef.current = { onSequenceChange, onQueueChange, onResult, onFinish };

  useImperativeHandle(ref, () => ({
    serve: () => sceneRef.current?.serve(),
    reset: () => sceneRef.current?.resetSequence(),
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const bridge = new Phaser.Events.EventEmitter();
    bridge.on("sequenceChange", (seq: ItemId[]) => callbacksRef.current.onSequenceChange(seq));
    bridge.on("queueChange", (queue: ActiveOrder[]) => callbacksRef.current.onQueueChange(queue));
    bridge.on("result", (result: ResultEvent) => callbacksRef.current.onResult(result));
    bridge.on("finish", (score: Score) => callbacksRef.current.onFinish(score));

    const scene = new MainScene(bridge);
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 800,
      height: 360,
      parent: containerRef.current,
      backgroundColor: "#1f2937",
      audio: { noAudio: true },
      scene,
    });
    sceneRef.current = scene;

    return () => {
      game.destroy(true);
      sceneRef.current = null;
    };
  }, []);

  return <div ref={containerRef} />;
});

export default GameCanvas;
