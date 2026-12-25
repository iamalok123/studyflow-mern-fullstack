import React, { ReactNode } from 'react';

interface ProgressRingProps {
  /** 0 to 100 */
  value: number;
  label: string;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}

const ProgressRing: React.FC<ProgressRingProps> = ({ value, label, size = 96, stroke = 9, color = '#059669', children }) => {
  const percent = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className="relative inline-grid place-items-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${Math.round(percent)}%`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeOpacity={0.14} strokeWidth={stroke} />
        {percent > 0 && (
          <circle
            className="ring-draw"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - percent / 100)}
            style={{ '--ring-length': circumference } as React.CSSProperties}
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
};

export default ProgressRing;
