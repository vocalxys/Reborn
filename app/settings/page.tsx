'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { motion } from 'motion/react';
import { Settings, User, Lock, History, Package, Download, Link as LinkIcon, Shield, Copy, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { currentUser, updateUser } = useStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'history'>('profile');

  if (!currentUser) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
          <Settings className="w-8 h-8 mr-3 text-gray-400" />
          설정
        </h1>
        <p className="text-gray-400 mt-1">내 정보와 구매 내역을 관리합니다.</p>
      </div>

      <div className="flex space-x-2 border-b border-white/10 pb-1">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === 'profile' 
              ? 'bg-white/10 text-white border-b-2 border-purple-500' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center">
            <User className="w-4 h-4 mr-2" />
            내 정보
          </div>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === 'history' 
              ? 'bg-white/10 text-white border-b-2 border-purple-500' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="flex items-center">
            <History className="w-4 h-4 mr-2" />
            구매 내역
          </div>
        </button>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-6 rounded-3xl min-h-[400px]"
      >
        {activeTab === 'profile' && <ProfileSettings currentUser={currentUser} updateUser={updateUser} />}
        {activeTab === 'history' && <PurchaseHistory currentUser={currentUser} />}
      </motion.div>
    </div>
  );
}

function ProfileSettings({ currentUser, updateUser }: any) {
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleUpdatePassword = () => {
    if (!newPassword) return;
    // In a real app, we would verify the old password first
    updateUser(currentUser.id, { password: newPassword });
    setPassword('');
    setNewPassword('');
    toast.success('비밀번호가 변경되었습니다.');
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center">
          <User className="w-5 h-5 mr-2 text-purple-400" />
          기본 정보
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-black/30 p-4 rounded-xl border border-white/5">
            <label className="block text-xs text-gray-500 mb-1">이름</label>
            <div className="text-white font-medium">{currentUser.name}</div>
          </div>
          <div className="bg-black/30 p-4 rounded-xl border border-white/5">
            <label className="block text-xs text-gray-500 mb-1">이메일</label>
            <div className="text-white font-medium">{currentUser.email}</div>
          </div>
          <div className="bg-black/30 p-4 rounded-xl border border-white/5">
            <label className="block text-xs text-gray-500 mb-1">랭크</label>
            <div className="text-purple-400 font-bold">{currentUser.rank}</div>
          </div>
          <div className="bg-black/30 p-4 rounded-xl border border-white/5">
            <label className="block text-xs text-gray-500 mb-1">보유 포인트</label>
            <div className="text-yellow-400 font-mono">{currentUser.points.toLocaleString()} P</div>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-white/10">
        <h3 className="text-lg font-bold text-white flex items-center">
          <Lock className="w-5 h-5 mr-2 text-purple-400" />
          비밀번호 변경
        </h3>
        <div className="space-y-3 bg-black/30 p-6 rounded-xl border border-white/5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">새 비밀번호</label>
            <input 
              type="password" 
              value={newPassword} 
              onChange={e => setNewPassword(e.target.value)} 
              className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500/50"
              placeholder="변경할 비밀번호 입력"
            />
          </div>
          <button 
            onClick={handleUpdatePassword}
            disabled={!newPassword}
            className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            비밀번호 변경
          </button>
        </div>
      </div>
    </div>
  );
}

function PurchaseHistory({ currentUser }: any) {
  const purchases = currentUser.purchases || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white flex items-center">
          <History className="w-5 h-5 mr-2 text-purple-400" />
          구매 기록
        </h3>
        <span className="text-sm text-gray-500">총 {purchases.length}건</span>
      </div>

      <div className="space-y-3">
        {purchases.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-black/20 rounded-2xl border border-white/5">
            구매 내역이 없습니다.
          </div>
        ) : (
          purchases.sort((a: any, b: any) => b.purchasedAt - a.purchasedAt).map((p: any) => (
            <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/5 rounded-lg">
                  {p.category === 'rank' ? <Shield className="w-6 h-6 text-purple-400" /> :
                   p.category === 'file' ? <Download className="w-6 h-6 text-blue-400" /> :
                   p.category === 'link' ? <LinkIcon className="w-6 h-6 text-emerald-400" /> :
                   p.category === 'text' ? <FileText className="w-6 h-6 text-yellow-400" /> :
                   <Package className="w-6 h-6 text-gray-400" />}
                </div>
                <div>
                  <div className="font-bold text-white text-lg">{p.itemName}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-2">
                    <span>{new Date(p.purchasedAt).toLocaleString('ko-KR')}</span>
                    <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                    <span className="text-yellow-400 font-mono">{p.price.toLocaleString()} P</span>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-auto">
                {p.category === 'file' && p.value && (
                  <a 
                    href={p.value} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full md:w-auto px-4 py-2 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg text-sm transition-colors"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    다운로드
                  </a>
                )}
                {p.category === 'link' && p.value && (
                  <a 
                    href={p.value} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full md:w-auto px-4 py-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg text-sm transition-colors"
                  >
                    <LinkIcon className="w-4 h-4 mr-2" />
                    링크 열기
                  </a>
                )}
                {p.category === 'text' && p.value && (
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <div className="bg-black/50 px-3 py-2 rounded-lg border border-white/10 text-sm font-mono text-gray-300 max-w-[200px] truncate">
                      {p.value}
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(p.value);
                        toast.success('복사되었습니다.');
                      }}
                      className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 transition-colors"
                      title="복사하기"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                )}
                {p.category === 'rank' && (
                  <div className="flex items-center justify-center w-full md:w-auto px-4 py-2 bg-purple-500/20 text-purple-400 rounded-lg text-sm cursor-default">
                    <Shield className="w-4 h-4 mr-2" />
                    랭크 적용됨
                  </div>
                )}
                {p.category === 'item' && (
                  <div className="flex items-center justify-center w-full md:w-auto px-4 py-2 bg-gray-500/20 text-gray-400 rounded-lg text-sm cursor-default">
                    <Check className="w-4 h-4 mr-2" />
                    구매 완료
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
