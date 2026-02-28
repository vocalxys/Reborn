'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Ticket, 
  MessageSquare, 
  CreditCard, 
  ShieldAlert,
  LogOut,
  Menu,
  X,
  Settings
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export function Navigation() {
  const pathname = usePathname();
  const { currentUser, setCurrentUser } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  if (!currentUser || !currentUser.licenseKey) return null;

  const links = [
    { href: '/', label: '대시보드', icon: LayoutDashboard },
    { href: '/shop', label: '상점', icon: ShoppingCart },
    { href: '/tickets', label: '고객센터', icon: Ticket },
    { href: '/boards', label: '게시판', icon: MessageSquare },
    { href: '/recharge', label: '포인트 충전', icon: CreditCard },
    { href: '/settings', label: '설정', icon: Settings },
  ];

  if (currentUser.role === 'admin') {
    links.push({ href: '/admin', label: '관리자 패널', icon: ShieldAlert });
  }

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex-shrink-0">
                <span className="font-display font-bold text-2xl neon-text tracking-tighter">REBORN</span>
              </Link>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`flex items-center px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                          isActive 
                            ? 'bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                            : 'text-gray-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 mr-2" />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="flex items-center space-x-4">
                <div className="text-right mr-4">
                  <div className="text-sm font-medium text-white">{currentUser.name}</div>
                  <div className="text-xs text-purple-400 font-mono">{currentUser.points.toLocaleString()} P</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 focus:outline-none"
              >
                {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden fixed top-16 left-0 right-0 z-40 glass border-b border-white/10"
          >
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center px-3 py-2 rounded-xl text-base font-medium ${
                      isActive ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {link.label}
                  </Link>
                );
              })}
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center px-3 py-2 rounded-xl text-base font-medium text-red-400 hover:bg-white/5 hover:text-red-300"
              >
                <LogOut className="w-5 h-5 mr-3" />
                로그아웃
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
