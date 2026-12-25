import React, { useId, useState } from 'react';
import type { IScorePoint } from '../../types/models';
import { formatDate } from '../../lib/format';

const WIDTH = 480;
const HEIGHT = 170;
const PAD = { top: 18, right: 40, bottom: 10, left: 34 };

/** Quiz scores in the order they were completed, oldest first. */
const ScoreTrend: React.FC<{ points: IScorePoint[] }> = ({ points }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const gradientId = useId();
  if (!points.length) return null;

  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
  const y = (score: number) => PAD.top + (1 - score / 100) * plotHeight;
  const line = points.map((point, index) => `${index ? 'L' : 'M'}${x(index)},${y(point.score)}`).join(' ');
  const last = points.length - 1;
  const shown = hovered ?? last;

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full touch-pan-y"
        role="img"
        aria-label={`Quiz scores, oldest to newest: ${points.map((point) => `${point.score}%`).join(', ')}`}
        onPointerLeave={() => setHovered(null)}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const position = (((event.clientX - box.left) / box.width) * WIDTH - PAD.left) / plotWidth;
          setHovered(Math.min(last, Math.max(0, Math.round(position * last))));
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 50, 100].map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#E2E8F0" />
            <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-slate-500 text-xs font-medium">
              {tick}
            </text>
          </g>
        ))}
        {points.length > 1 && (
          <>
            <path d={`${line} L${x(last)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${gradientId})`} className="fade-in-late" />
            <path d={line} pathLength={1} fill="none" stroke="#6366F1" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="line-draw" />
          </>
        )}
        {hovered !== null && <line x1={x(hovered)} x2={x(hovered)} y1={PAD.top} y2={y(0)} stroke="#94A3B8" />}
        <circle cx={x(shown)} cy={y(points[shown].score)} r={5} fill="#6366F1" stroke="#fff" strokeWidth={2} />
        {hovered === null && (
          <text x={x(last) + 10} y={y(points[last].score) + 4} className="fill-slate-800 text-xs font-bold">
            {points[last].score}%
          </text>
        )}
      </svg>
      <figcaption className="flex items-center justify-between gap-3 text-xs text-slate-600">
        <span className="truncate font-semibold text-slate-800">{points[shown].title}</span>
        <span className="shrink-0">
          {points[shown].score}% · {formatDate(points[shown].completedAt)}
        </span>
      </figcaption>
    </figure>
  );
};

export default ScoreTrend;
