'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { useRouter, usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser, fetchState } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
    fetchState(); // Fetch latest state on mount
  }, [fetchState]);

  useEffect(() => {
    if (!isMounted) return;

    if (!currentUser && pathname !== '/login') {
      router.push('/login');
    } else if (currentUser && pathname === '/login') {
      router.push('/');
    }
  }, [currentUser, pathname, router, isMounted]);

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (currentUser?.isBanned) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505] flex-col">
        <h1 className="text-3xl font-bold text-red-500 mb-4">접근 금지</h1>
        <p className="text-gray-400">이 계정은 관리자에 의해 차단되었습니다.</p>
      </div>
    );
  }

  // If not logged in and not on login page, don't render children
  if (!currentUser && pathname !== '/login') return null;

  return (
    <>
      {children}
    </>
  );
}
