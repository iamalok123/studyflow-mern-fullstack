import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import { errorMessage } from '../../lib/format';
import authService from '../../services/authService';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
}

const PasswordField: React.FC<PasswordFieldProps> = ({ label, value, onChange, placeholder, autoComplete }) => {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <div className='relative'>
      <label className='block'>
        <span className='mb-1.5 block text-sm font-bold text-slate-800'>{label}</span>
        <input
          type={isVisible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          autoComplete={autoComplete}
          className='app-input h-12 rounded-xl pl-4 pr-13'
          placeholder={placeholder}
        />
      </label>
      <button
        type='button'
        onClick={() => setIsVisible(!isVisible)}
        aria-label={`${isVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
        className='absolute bottom-1 right-1 grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:text-foreground'
      >
        {isVisible ? <EyeOff className='h-5 w-5' aria-hidden='true' /> : <Eye className='h-5 w-5' aria-hidden='true' />}
      </button>
    </div>
  );
};

const PasswordForm: React.FC = () => {
  const [values, setValues] = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);
  const set = (field: keyof typeof EMPTY) => (value: string) => setValues((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (values.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (values.newPassword !== values.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setIsSaving(true);
    try {
      await authService.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success('Password changed successfully');
      setValues(EMPTY);
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to change password'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      <PasswordField label='Current password' value={values.currentPassword} onChange={set('currentPassword')} placeholder='Enter current password' autoComplete='current-password' />
      <PasswordField label='New password' value={values.newPassword} onChange={set('newPassword')} placeholder='Enter new password (min 8 chars)' autoComplete='new-password' />
      <PasswordField label='Confirm password' value={values.confirmPassword} onChange={set('confirmPassword')} placeholder='Confirm new password' autoComplete='new-password' />
      <Button type='submit' disabled={isSaving} className='w-full sm:w-auto'>
        <Lock className='h-4 w-4' strokeWidth={2.5} aria-hidden='true' />
        {isSaving ? 'Changing Password...' : 'Change Password'}
      </Button>
    </form>
  );
};

export default PasswordForm;
