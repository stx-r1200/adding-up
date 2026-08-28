export default function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 70
      ? "bg-buy text-white"
      : score >= 50
      ? "bg-buy-light text-buy"
      : "bg-slate-100 text-slate-500";

  return (
    <span className={`inline-flex h-9 w-12 items-center justify-center rounded-full text-sm font-bold ${tone}`}>
      {score}
    </span>
  );
}
