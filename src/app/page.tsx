"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import type { GameCanvasHandle } from "@/components/GameCanvas";
import RecipeBook from "@/components/RecipeBook";
import FailTracker from "@/components/FailTracker";
import FinishScreen from "@/components/FinishScreen";
import type { ActiveOrder, Score } from "@/game/MainScene";
import { getItem, type ItemId } from "@/lib/game-data";

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });

export default function Home() {
  const canvasRef = useRef<GameCanvasHandle>(null);
  const [sequence, setSequence] = useState<ItemId[]>([]);
  const [queue, setQueue] = useState<ActiveOrder[]>([]);
  const [score, setScore] = useState<Score>({ correct: 0, failed: 0 });
  const [finished, setFinished] = useState<Score | null>(null);

  const activeOrder = queue[0];

  return (
    <div className="flex min-h-screen flex-col items-center gap-4 bg-zinc-50 p-8 font-sans dark:bg-black dark:text-zinc-50">
      <h1 className="text-2xl font-semibold">Abang Nasgor</h1>

      <RecipeBook />

      <div className="flex w-full max-w-[800px] items-center justify-between text-sm">
        <span>
          Order up: <strong>{activeOrder ? activeOrder.recipeName : "—"}</strong>
          {queue.length > 1 && ` (+${queue.length - 1} waiting)`}
        </span>
        <span>
          {score.correct} correct / {score.failed} failed
        </span>
      </div>

      <div className="relative">
        <GameCanvas
          ref={canvasRef}
          onSequenceChange={setSequence}
          onQueueChange={setQueue}
          onResult={(result) => setScore(result.score)}
          onFinish={setFinished}
        />
        {finished && <FinishScreen score={finished} />}
      </div>

      <div className="flex w-full max-w-[800px] items-center gap-1 text-sm">
        <span>Sequence:</span>
        {sequence.length ? (
          sequence.map((id, i) => (
            <Image key={i} src={getItem(id).sprite} alt={getItem(id).name} width={24} height={24} className="object-contain" />
          ))
        ) : (
          <span>—</span>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => canvasRef.current?.reset()}
          disabled={!sequence.length}
          className="rounded-full border border-zinc-400 px-6 py-2 font-medium disabled:opacity-40 dark:border-zinc-600"
        >
          Reset
        </button>
        <button
          onClick={() => canvasRef.current?.serve()}
          disabled={!activeOrder}
          className="rounded-full bg-foreground px-6 py-2 font-medium text-background disabled:opacity-40"
        >
          Serve
        </button>
      </div>

      <FailTracker count={score.failed} />
    </div>
  );
}
