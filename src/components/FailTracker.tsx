export default function FailTracker({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <div className="flex gap-1" aria-label={`${count} failed orders`}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="text-xl text-red-500">
          ✕
        </span>
      ))}
    </div>
  );
}
