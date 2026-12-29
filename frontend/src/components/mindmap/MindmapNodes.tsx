import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { BrainCircuit, ChevronDown, ChevronLeft, ChevronRight, Network } from 'lucide-react';

const HIDDEN = { opacity: 0 };
const TOGGLE = 'press absolute z-10 cursor-pointer rounded-full border bg-white p-1 shadow-sm hover:bg-slate-50';

/** Levels appear one after another, from the centre outwards. */
const DEPTH_STEP_MS = 140;

export const CenterNode = ({ data }: { data: any }) => (
  <div className="relative w-64">
    <Handle type="source" position={Position.Left} id="left" style={HIDDEN} />
    <Handle type="source" position={Position.Right} id="right" style={HIDDEN} />
    <div className="pop relative flex flex-col items-center rounded-3xl bg-primary px-6 py-5 text-center text-white shadow-xl shadow-slate-950/20">
    <BrainCircuit className="mb-3 h-8 w-8 text-emerald-400 dark:text-primary-foreground" strokeWidth={2.2} aria-hidden="true" />
    <h3 className="text-2xl leading-tight font-bold wrap-anywhere">{data.label}</h3>
    {data.hasChildren && (
      <button
        type="button"
        onClick={() => data.onToggleCollapse('root')}
        aria-expanded={!data.isCollapsed}
        aria-label={data.isCollapsed ? 'Show branches' : 'Hide branches'}
        className={`${TOGGLE} -bottom-4 border-border text-slate-800`}
      >
        {data.isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
      </button>
    )}
    </div>
  </div>
);

const SIZES = {
  1: { card: 'w-72 p-4', text: 'text-2xl font-bold text-foreground' },
  2: { card: 'w-60 bg-white p-3', text: 'text-base font-bold text-foreground' },
  3: { card: 'w-48 bg-white p-3', text: 'text-sm font-semibold text-slate-700' },
};

export const BranchNode = ({ data }: { data: any }) => {
  const { color, direction, depth, label, hasChildren, isCollapsed, id } = data;
  const isLeft = direction === 'left';
  const size = SIZES[Math.min(depth, 3) as 1 | 2 | 3];
  const CollapsedIcon = isLeft ? ChevronLeft : ChevronRight;

  return (
    <div className="relative">
      <Handle type="target" position={isLeft ? Position.Right : Position.Left} id={isLeft ? 'right' : 'left'} style={HIDDEN} />
      <Handle type="source" position={isLeft ? Position.Left : Position.Right} id={isLeft ? 'left' : 'right'} style={HIDDEN} />
      {/* Only the card moves: lines are measured from the handles, which have to be in place at once. */}
      <div
        className={`animate-in fade-in relative rounded-2xl border-2 text-left duration-500 ease-out-soft fill-mode-both ${isLeft ? 'slide-in-from-right-10' : 'slide-in-from-left-10'} ${color.border} ${size.card} ${depth === 1 ? color.bg : ''}`}
        style={{ animationDelay: `${depth * DEPTH_STEP_MS}ms` }}
      >
        {depth === 1 && <Network className={`mb-2 h-6 w-6 ${color.text}`} strokeWidth={2.2} aria-hidden="true" />}
        <h4 className={`${size.text} wrap-anywhere`}>{label}</h4>
        {hasChildren && (
          <button
            type="button"
            onClick={() => data.onToggleCollapse(id)}
            aria-expanded={!isCollapsed}
            aria-label={`${isCollapsed ? 'Expand' : 'Collapse'} ${label}`}
            className={`${TOGGLE} top-1/2 -translate-y-1/2 ${isLeft ? '-left-3.5' : '-right-3.5'} ${color.text} ${color.border}`}
          >
            {isCollapsed ? <CollapsedIcon size={16} /> : <ChevronDown size={16} />}
          </button>
        )}
      </div>
    </div>
  );
};
