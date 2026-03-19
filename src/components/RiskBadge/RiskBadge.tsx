interface RiskBadgeProps {
  percentile?: number;
}

function getRiskGrade(percentile?: number): { grade: string; tone: string } {
  if (percentile == null) {
    return { grade: "B", tone: "bg-sky-500/15 text-sky-300 border-sky-500/40" };
  }
  if (percentile <= 25) {
    return { grade: "A", tone: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" };
  }
  if (percentile <= 50) {
    return { grade: "B", tone: "bg-sky-500/15 text-sky-300 border-sky-500/40" };
  }
  if (percentile <= 75) {
    return { grade: "C", tone: "bg-amber-500/15 text-amber-300 border-amber-500/40" };
  }
  return { grade: "D", tone: "bg-red-500/15 text-red-300 border-red-500/40" };
}

export function RiskBadge({ percentile }: RiskBadgeProps) {
  const { grade, tone } = getRiskGrade(percentile);
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tone}`}>
      Risk {grade}
    </span>
  );
}

