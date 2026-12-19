"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { GameCanvasHandle, ResultEvent } from "@/components/GameCanvas";
import type { ActiveOrder, Score } from "@/game/MainScene";
import type { ItemId } from "@/lib/game-data";

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });

export default function Home() {
  const canvasRef = useRef<GameCanvasHandle>(null);
  const [sequence, setSequence] = useState<ItemId[]>([]);
  const [queue, setQueue] = useState<ActiveOrder[]>([]);
  const [score, setScore] = useState<Score>({ correct: 0, failed: 0 });
  const [lastResult, setLastResult] = useState<ResultEvent | null>(null);
  const [finished, setFinished] = useState<Score | null>(null);

  return (
    <div className="flex flex-col items-center gap-4 bg-zinc-50 p-8 font-sans dark:bg-black">
      <h1 className="text-2xl font-semibold">Abang Nasgor</h1>

      <GameCanvas
        ref={canvasRef}
        onSequenceChange={setSequence}
        onQueueChange={setQueue}
        onResult={(result) => {
          setLastResult(result);
          setScore(result.score);
        }}
        onFinish={setFinished}
      />

      <div className="flex w-full max-w-[800px] flex-col gap-2 text-sm">
        <p>Sequence: {sequence.join(" > ") || "(empty)"}</p>
        <p>
          Active order: {queue[0] ? queue[0].recipeName : "(none yet)"} — queued: {queue.length}
        </p>
        <p>
          Score: {score.correct} correct / {score.failed} failed
        </p>
        {lastResult && <p>Last serve: {lastResult.correct ? "correct!" : "failed"}</p>}
        {finished && (
          <p className="font-semibold">
            Shift ended — final score: {finished.correct} correct / {finished.failed} failed
          </p>
        )}
      </div>

      <button
        onClick={() => canvasRef.current?.serve()}
        className="rounded-full bg-foreground px-6 py-2 font-medium text-background"
      >
        Serve
      </button>
    </div>
  );
}
