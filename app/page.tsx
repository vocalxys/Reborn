'use client';

import { useStore } from '@/lib/store';
import { motion } from 'motion/react';
import { Shield, Zap, Clock, User as UserIcon, CreditCard } from 'lucide-react';

export default function Dashboard() {
  const { currentUser, announcements } = useStore();

  if (!currentUser) return null;

  const expiryDate = currentUser.licenseExpiry 
    ? new Date(currentUser.licenseExpiry).toLocaleDateString('ko-KR', { 
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    : '무제한';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight">대시보드</h1>
          <p className="text-gray-400 mt-1">환영합니다, {currentUser.name}님.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass p-6 rounded-2xl relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-500/20 rounded-full blur-2xl group-hover:bg-purple-500/30 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <UserIcon className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <h3 className="text-gray-400 text-sm font-medium">현재 랭크</h3>
          <p className="text-2xl font-bold text-white mt-1">{currentUser.rank}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass p-6 rounded-2xl relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-pink-500/20 rounded-full blur-2xl group-hover:bg-pink-500/30 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <CreditCard className="w-6 h-6 text-pink-400" />
            </div>
          </div>
          <h3 className="text-gray-400 text-sm font-medium">보유 포인트</h3>
          <p className="text-2xl font-bold text-white mt-1 font-mono">{currentUser.points.toLocaleString()} P</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-6 rounded-2xl relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl group-hover:bg-blue-500/30 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <Shield className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <h3 className="text-gray-400 text-sm font-medium">권한</h3>
          <p className="text-2xl font-bold text-white mt-1 capitalize">{currentUser.role === 'admin' ? '관리자' : '일반 유저'}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-6 rounded-2xl relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/20 rounded-full blur-2xl group-hover:bg-emerald-500/30 transition-all"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <Clock className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
          <h3 className="text-gray-400 text-sm font-medium">라이센스 만료일</h3>
          <p className="text-sm font-bold text-white mt-1">{expiryDate}</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-400" />
            최근 공지사항
          </h2>
          <div className="space-y-4">
            {announcements.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">등록된 공지사항이 없습니다.</div>
            ) : (
              announcements.slice(0, 5).map((ann) => (
                <div key={ann.id} className="p-4 bg-white/5 rounded-xl border border-white/5">
                  <h3 className="font-medium text-white">{ann.title}</h3>
                  <p className="text-sm text-gray-400 mt-1 whitespace-pre-wrap">{ann.content}</p>
                  <span className="text-xs text-gray-500 mt-2 block">{new Date(ann.createdAt).toLocaleDateString('ko-KR')}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
