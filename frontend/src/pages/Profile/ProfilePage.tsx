import React, { ReactNode, useEffect, useState } from 'react';
import { Lock, Save, ShieldCheck, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import PageHeader from '../../components/common/PageHeader';
import { useAuth } from '../../context/useAuth';
import { errorMessage, formatDate } from '../../lib/format';
import authService from '../../services/authService';
import GoogleNotice from './GoogleNotice';
import PasswordForm from './PasswordForm';

interface SectionProps {
  icon: typeof User;
  title: string;
  text: string;
  aside?: ReactNode;
  index: number;
  children: ReactNode;
}

const Section: React.FC<SectionProps> = ({ icon: Icon, title, text, aside, index, children }) => (
  <section className='rise app-panel p-5 sm:p-8' style={{ '--i': index } as React.CSSProperties}>
    <div className='mb-6 flex flex-wrap items-center gap-3'>
      <span className='grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800'>
        <Icon className='h-5 w-5' strokeWidth={2.25} aria-hidden='true' />
      </span>
      <div className='min-w-0 flex-1'>
        <h2 className='text-lg font-bold tracking-tight text-foreground'>{title}</h2>
        <p className='text-sm text-slate-600'>{text}</p>
      </div>
      {aside}
    </div>
    {children}
  </section>
);

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  // Null until the user types, so a refresh from the server never overwrites an edit.
  const [draftName, setDraftName] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const username = draftName ?? user?.username ?? '';
  const isGoogleUser = user?.authProvider === 'google' || Boolean(user?.googleId);

  // The signed-in user is already known, so the page shows at once and this only refreshes it.
  useEffect(() => {
    authService.getProfile()
      .then((response) => response?.data && updateUser(response.data))
      .catch((error) => toast.error(errorMessage(error, 'Failed to load profile')));
  }, [updateUser]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!username.trim()) {
      toast.error('Username cannot be empty');
      return;
    }
    setIsSaving(true);
    try {
      const response = await authService.updateProfile({ username });
      updateUser(response.data);
      setDraftName(null);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to update profile'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className='app-page max-w-3xl space-y-6 pb-10'>
      <PageHeader title='Profile Settings' subtitle='Manage your account information and security' />

      <div className='rise flex items-center gap-4 panel-sheen relative overflow-hidden rounded-2xl dark:border dark:border-border bg-[#0F172A] p-5 text-[#F8FAFC] sm:gap-6 sm:p-8 dark:bg-card'>
        <span className='pop grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#34D399] text-2xl font-bold text-[#022C22] sm:h-20 sm:w-20 sm:text-3xl'>
          {user?.profileImage
            ? <img src={user.profileImage} alt='' className='h-full w-full object-cover' referrerPolicy='no-referrer' />
            : (user?.username?.[0]?.toUpperCase() ?? <User aria-hidden='true' />)}
        </span>
        <div className='min-w-0'>
          <p className='truncate text-xl font-bold tracking-tight sm:text-2xl'>{user?.username}</p>
          <p className='truncate text-sm text-[#CBD5E1]'>{user?.email}</p>
          {user?.createdAt && <p className='mt-1 text-xs font-semibold text-[#6EE7B7]'>Studying here since {formatDate(user.createdAt)}</p>}
        </div>
      </div>

      <Section icon={User} title='Personal Information' text='This name appears across StudyFlow' index={1}>
        <form onSubmit={handleSubmit} className='space-y-5'>
          <label className='block'>
            <span className='mb-1.5 block text-sm font-bold text-slate-800'>Username</span>
            <input
              type='text'
              value={username}
              onChange={(event) => setDraftName(event.target.value)}
              autoComplete='username'
              className='app-input h-12 rounded-xl px-4'
              placeholder='Your username'
            />
          </label>
          <label className='block'>
            <span className='mb-1.5 block text-sm font-bold text-slate-800'>Email</span>
            <input
              type='email'
              value={user?.email ?? ''}
              readOnly
              className='h-12 w-full cursor-not-allowed rounded-xl border-2 border-border bg-slate-100 px-4 text-sm font-medium text-slate-600'
            />
            <span className='mt-1.5 block text-xs text-slate-600'>Email cannot be changed</span>
          </label>
          <Button type='submit' disabled={isSaving || username === user?.username} className='w-full sm:w-auto'>
            <Save className='h-4 w-4' strokeWidth={2.5} aria-hidden='true' />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </Section>

      {isGoogleUser ? (
        <Section
          icon={ShieldCheck}
          title='Authentication & Security'
          text='Your account uses single sign-on'
          index={2}
          aside={<span className='rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900'>Google Account</span>}
        >
          <GoogleNotice email={user?.email} />
        </Section>
      ) : (
        <Section icon={Lock} title='Change Password' text='Use at least 8 characters' index={2}>
          <PasswordForm />
        </Section>
      )}
    </div>
  );
};

export default ProfilePage;
