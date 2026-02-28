'use client';

import { useStore } from '@/lib/store';
import Link from 'next/link';
import { motion } from 'motion/react';
import { MessageSquare, ChevronRight } from 'lucide-react';

export default function BoardsListPage() {
  const { boards, currentUser } = useStore();

  if (!currentUser) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
          <MessageSquare className="w-8 h-8 mr-3 text-pink-400" />
          게시판 목록
        </h1>
        <p className="text-gray-400 mt-1">원하는 게시판을 선택하여 소통해보세요.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {boards.map((board) => (
          <Link key={board.id} href={`/boards/${board.id}`}>
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="glass p-6 rounded-2xl cursor-pointer group transition-all hover:bg-white/10"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-pink-400 transition-colors">{board.name}</h3>
                  <p className="text-sm text-gray-400">{board.description}</p>
                  <div className="mt-4 inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-purple-400">
                    최소 랭크: {board.minRank}
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-gray-500 group-hover:text-white transition-colors" />
              </div>
            </motion.div>
          </Link>
        ))}
        {boards.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400 glass rounded-2xl">
            생성된 게시판이 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}
