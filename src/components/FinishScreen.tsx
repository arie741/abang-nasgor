import type { Score } from "@/game/MainScene";

export default function FinishScreen({ score }: { score: Score }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 text-white">
      <h2 className="text-2xl font-semibold">Shift&apos;s over!</h2>
      <p>{score.correct} correct</p>
      <p>{score.failed} failed</p>
    </div>
  );
}
