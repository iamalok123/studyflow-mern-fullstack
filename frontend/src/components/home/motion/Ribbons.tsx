import { cn } from '@/lib/utils';

// Each ribbon is a thick stroke; together they read as a flowing band of the study colours.
const RIBBONS = [
  { d: 'M-80 260 C 220 140, 420 360, 720 250 S 1200 120, 1560 230', color: '#10B981', width: 26 },
  { d: 'M-80 290 C 240 170, 430 390, 730 280 S 1210 150, 1560 262', color: '#14B8A6', width: 18 },
  { d: 'M-80 318 C 260 200, 440 420, 740 310 S 1220 180, 1560 292', color: '#F59E0B', width: 14 },
  { d: 'M-80 342 C 280 226, 450 446, 750 336 S 1230 206, 1560 318', color: '#6366F1', width: 10 },
];

/** Colour ribbons that draw in once, then drift slowly. Purely decorative. */
const Ribbons = ({ className }: { className?: string }) => (
  <svg className={cn('pointer-events-none', className)} viewBox='0 0 1480 520' fill='none' preserveAspectRatio='xMidYMid slice' aria-hidden='true'>
    <defs>
      <linearGradient id='ribbon-fade' x1='0' x2='1'>
        <stop offset='0' stopColor='white' stopOpacity='0' />
        <stop offset='0.15' stopColor='white' />
        <stop offset='0.85' stopColor='white' />
        <stop offset='1' stopColor='white' stopOpacity='0' />
      </linearGradient>
      <mask id='ribbon-mask'><rect width='1480' height='520' fill='url(#ribbon-fade)' /></mask>
    </defs>
    <g mask='url(#ribbon-mask)'>
      <g className='ribbon-sway'>
        {RIBBONS.map((ribbon, index) => (
          <path
            key={ribbon.color}
            d={ribbon.d}
            stroke={ribbon.color}
            strokeWidth={ribbon.width}
            strokeLinecap='round'
            className='ribbon-path'
            style={{ animationDelay: `${200 + index * 140}ms`, opacity: 0.9 - index * 0.08 }}
          />
        ))}
      </g>
    </g>
  </svg>
);

export default Ribbons;
