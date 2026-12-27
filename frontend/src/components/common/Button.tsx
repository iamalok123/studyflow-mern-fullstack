import React, { ReactNode, ButtonHTMLAttributes } from 'react';
import { Button as UIButton } from '@/components/ui/button';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md';
}

/** The app's button, kept for existing callers; built on shadcn's Button. */
const Button: React.FC<ButtonProps> = ({ type = 'button', variant = 'primary', size = 'md', ...props }) => (
  <UIButton type={type} variant={variant === 'primary' ? 'default' : 'outline'} size={size === 'sm' ? 'sm' : 'default'} {...props} />
);

export default Button;
