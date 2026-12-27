import { ComponentProps, ElementType } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AuthFieldProps extends ComponentProps<'input'> {
  id: string;
  label: string;
  icon: ElementType;
}

/** A labelled input with a leading icon. */
const AuthField = ({ id, label, icon: Icon, ...props }: AuthFieldProps) => (
  <div className='grid gap-1.5'>
    <Label htmlFor={id} className='text-sm font-semibold text-foreground'>{label}</Label>
    <div className='relative'>
      <Icon className='pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground' aria-hidden='true' />
      <Input id={id} className='h-10 rounded-xl pl-10 text-sm' {...props} />
    </div>
  </div>
);

export default AuthField;
