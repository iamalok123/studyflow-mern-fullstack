import React, { ReactNode, ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md';
}

const BASE = 'inline-flex items-center justify-center gap-2 font-bold rounded-full whitespace-nowrap transition-[translate,scale,background-color,border-color,color] duration-200 ease-out-soft active:scale-[0.96] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100';
const LIGHT = 'bg-white border border-slate-200 text-slate-800 shadow-sm enabled:hover:-translate-y-0.5 enabled:hover:border-emerald-300 enabled:hover:text-emerald-700';

const VARIANTS = {
  primary: 'bg-slate-950 text-white shadow-lg shadow-slate-950/15 enabled:hover:-translate-y-0.5 enabled:hover:bg-slate-800',
  secondary: LIGHT,
  outline: LIGHT,
};

const SIZES = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-11 px-5 text-sm',
};

const Button: React.FC<ButtonProps> = ({ children, type = "button", className = "", variant = "primary", size = "md", ...props }) => (
  <button type={type} className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`} {...props}>
    {children}
  </button>
);

export default Button;
