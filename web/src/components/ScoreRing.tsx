type ScoreRingProps = {
  score: number | null;
  grade: string;
};

export function ScoreRing({ score, grade }: ScoreRingProps) {
  const value = score ?? 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color = score === null ? "#64748b" : score >= 80 ? "#c8f542" : score >= 60 ? "#fbbf24" : "#fb7185";

  return (
    <div className="relative grid h-24 w-24 place-items-center">
      <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="#243041" strokeWidth="7" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={score === null ? circumference : offset}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-xl font-semibold">{score === null ? "—" : Math.round(score)}</div>
        <div className="text-[10px] uppercase tracking-widest text-slate-400">{grade}</div>
      </div>
    </div>
  );
}
