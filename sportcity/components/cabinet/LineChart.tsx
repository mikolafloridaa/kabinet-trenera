/** Невеликий графік: одна точка на кожну збережену вагу. */
export default function LineChart({ values, labels }: { values: number[]; labels: string[] }) {
  const w = 300;
  const h = 90;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const r = values.length > 60 ? 1.5 : values.length > 20 ? 2.5 : 4;
  const xy = values.map((v, i) => [
    10 + (i * (w - 20)) / Math.max(values.length - 1, 1),
    h - 10 - ((v - min) / span) * (h - 20),
  ]);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="mt-2 h-24 w-full"
      role="img"
      aria-label={labels.join("; ")}
    >
      <polyline
        fill="none"
        stroke="#0f766e"
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        points={xy.map((p) => p.join(",")).join(" ")}
      />
      {xy.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#115e59">
          <title>{labels[i]}</title>
        </circle>
      ))}
    </svg>
  );
}
