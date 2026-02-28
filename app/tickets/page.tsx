'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { motion } from 'motion/react';
import { Ticket as TicketIcon, Plus, MessageCircle } from 'lucide-react';

export default function TicketsPage() {
  const { tickets, currentUser, addTicket, addTicketMessage, removeTicket, users } = useStore();
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  if (!currentUser) return null;

  const myTickets = tickets.filter(t => t.userId === currentUser.id);

  const handleSendMessage = (ticketId: string) => {
    if (!message.trim()) return;
    addTicketMessage(ticketId, {
      senderId: currentUser.id,
      text: message,
      timestamp: Date.now()
    });
    setMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !reason) return;

    addTicket({
      id: `ticket-${Date.now()}`,
      userId: currentUser.id,
      title,
      reason,
      status: '대기중',
      createdAt: Date.now(),
      messages: []
    });

    setIsCreating(false);
    setTitle('');
    setReason('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
            <TicketIcon className="w-8 h-8 mr-3 text-blue-400" />
            고객센터
          </h1>
          <p className="text-gray-400 mt-1">문의사항을 남겨주시면 관리자가 답변해 드립니다.</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors"
        >
          {isCreating ? '취소' : <><Plus className="w-4 h-4 mr-2" /> 문의하기</>}
        </button>
      </div>

      {isCreating && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass p-6 rounded-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">문의 제목</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">문의 사유 / 내용</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors"
              >
                제출하기
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="space-y-4">
        {myTickets.length === 0 ? (
          <div className="py-12 text-center text-gray-400 glass rounded-2xl">
            등록된 문의가 없습니다.
          </div>
        ) : (
          myTickets.sort((a, b) => b.createdAt - a.createdAt).map((ticket) => {
            const isExpanded = expandedTicket === ticket.id;
            
            return (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl overflow-hidden"
              >
                <div 
                  className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 cursor-pointer hover:bg-white/5 transition-colors"
                  onClick={() => setExpandedTicket(isExpanded ? null : ticket.id)}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-white">{ticket.title}</h3>
                      <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                        ticket.status === '대기중' ? 'bg-yellow-500/20 text-yellow-400' :
                        ticket.status === '처리중' ? 'bg-blue-500/20 text-blue-400' :
                        ticket.status === '해결됨' ? 'bg-emerald-500/20 text-emerald-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 line-clamp-2">{ticket.reason}</p>
                    <div className="text-xs text-gray-500 mt-2">
                      {new Date(ticket.createdAt).toLocaleString('ko-KR')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={() => removeTicket(ticket.id)}
                      className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-sm text-red-400 transition-colors whitespace-nowrap"
                    >
                      삭제
                    </button>
                    <button 
                      onClick={() => setExpandedTicket(isExpanded ? null : ticket.id)}
                      className="flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-white transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      대화 보기 ({ticket.messages.length})
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-white/10 bg-black/20 p-6">
                    <div className="space-y-4 mb-4 max-h-80 overflow-y-auto custom-scrollbar pr-2">
                      {ticket.messages.map((m: any, idx: number) => {
                        const isMe = m.senderId === currentUser.id;
                        const sender = users.find((u:any) => u.id === m.senderId);
                        const isAdmin = sender?.role === 'admin';
                        
                        return (
                          <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-xs ${isAdmin ? 'text-red-400 font-bold' : 'text-gray-400'}`}>
                                {isAdmin ? '관리자' : (sender?.name || '알 수 없음')}
                              </span>
                              <span className="text-[10px] text-gray-500">{new Date(m.timestamp).toLocaleTimeString('ko-KR')}</span>
                            </div>
                            <div className={`px-4 py-2 rounded-2xl text-sm max-w-[80%] whitespace-pre-wrap ${
                              isMe ? 'bg-blue-500/20 text-blue-100 rounded-tr-none' : 'bg-white/10 text-gray-200 rounded-tl-none'
                            }`}>
                              {m.text}
                            </div>
                          </div>
                        );
                      })}
                      {ticket.messages.length === 0 && (
                        <div className="text-center text-sm text-gray-500 py-8">아직 대화 내역이 없습니다. 관리자의 답변을 기다려주세요.</div>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                      <input
                        type="text"
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendMessage(ticket.id)}
                        placeholder="메시지를 입력하세요..."
                        className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50"
                      />
                      <button 
                        onClick={() => handleSendMessage(ticket.id)}
                        className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-sm transition-colors font-medium"
                      >
                        전송
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
