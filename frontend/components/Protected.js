'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PageSpinner } from './Skeleton';

export default function Protected({ children, roles }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/login');
    else if (roles && !roles.includes(user.role)) router.replace('/');
  }, [ready, user, roles, router]);

  if (!ready || !user || (roles && !roles.includes(user.role))) {
    return <PageSpinner label="Checking your session" />;
  }
  return children;
}
