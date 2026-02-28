'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { motion } from 'motion/react';
import { CreditCard, ArrowRight, AlertCircle } from 'lucide-react';

export default function RechargePage() {
  const { currentUser, addRechargeRequest, rechargeRequests } = useStore();
  const [amount, setAmount] = useState<number>(10000);
  const [depositorName, setDepositorName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!currentUser) return null;

  const myRequests = rechargeRequests.filter(r => r.userId === currentUser.id).sort((a, b) => b.createdAt - a.createdAt);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !depositorName) return;

    addRechargeRequest({
      id: `req-${Date.now()}`,
      userId: currentUser.id,
      amount,
      depositorName,
      status: '대기중',
      createdAt: Date.now(),
      type: '수동'
    });

    setIsSubmitted(true);
    setAmount(10000);
    setDepositorName('');
    
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
          <CreditCard className="w-8 h-8 mr-3 text-emerald-400" />
          포인트 충전
        </h1>
        <p className="text-gray-400 mt-1">계좌이체를 통해 포인트를 충전하세요. (자동충전 불가, 수동 승인)</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass p-8 rounded-3xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start">
            <AlertCircle className="w-5 h-5 text-emerald-400 mr-3 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-emerald-200">
              <p className="font-bold mb-1">입금 계좌 안내</p>
              <p>토스뱅크 1000-8676-0922 (예금주: ㅁㄱㅂ)</p>
              <p className="mt-2 text-emerald-400/80 text-xs">입금 후 아래 폼을 작성해주시면 확인 후 충전해드립니다.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">충전 금액 (원)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min="1000"
                step="1000"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">입금자명</label>
              <input
                type="text"
                value={depositorName}
                onChange={(e) => setDepositorName(e.target.value)}
                placeholder="실제 입금자명 입력"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                required
              />
            </div>
            
            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-xl font-medium transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)]"
            >
              <span>{isSubmitted ? '신청 완료!' : '충전 신청하기'}</span>
              {!isSubmitted && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass p-8 rounded-3xl"
        >
          <h2 className="text-xl font-bold text-white mb-6">나의 충전 내역</h2>
          
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {myRequests.length === 0 ? (
              <p className="text-center text-gray-500 py-8">충전 내역이 없습니다.</p>
            ) : (
              myRequests.map((req) => (
                <div key={req.id} className="p-4 bg-white/5 border border-white/5 rounded-xl flex justify-between items-center">
                  <div>
                    <div className="font-mono font-bold text-white">{req.amount.toLocaleString()} 원</div>
                    <div className="text-xs text-gray-400 mt-1">{new Date(req.createdAt).toLocaleString('ko-KR')}</div>
                  </div>
                  <div className={`px-3 py-1 rounded-lg text-xs font-medium ${
                    req.status === '대기중' ? 'bg-yellow-500/20 text-yellow-400' :
                    req.status === '승인됨' ? 'bg-emerald-500/20 text-emerald-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {req.status}
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
