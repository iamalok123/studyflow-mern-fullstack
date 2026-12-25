import { BookOpen, BrainCircuit, FileText, Folder, LayoutDashboard, LucideIcon, RotateCcwSquare, User } from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Today',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/review', label: 'Daily Review', icon: RotateCcwSquare },
    ],
  },
  {
    title: 'Library',
    items: [
      { path: '/workspaces', label: 'Workspaces', icon: Folder },
      { path: '/documents', label: 'Documents', icon: FileText },
    ],
  },
  {
    title: 'Practice',
    items: [
      { path: '/flashcards', label: 'Flashcards', icon: BookOpen },
      { path: '/quizzes', label: 'Quizzes', icon: BrainCircuit },
    ],
  },
  {
    title: 'Account',
    items: [{ path: '/profile', label: 'Profile', icon: User }],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export const activeNavItem = (pathname: string) =>
  NAV_ITEMS.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
