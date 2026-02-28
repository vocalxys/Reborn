'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { motion } from 'motion/react';
import { ShieldAlert, Key, Users, ShoppingBag, Ticket, Banknote, Megaphone, LayoutList, Settings, Activity, Server, Clock, FileText, MessageSquare, Heart, Eye, Trash2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { playSound } from '@/lib/utils';

export default function AdminPage() {
  const { 
    currentUser, licenses, users, shopItems, tickets, rechargeRequests, announcements, boards, posts,
    addLicense, removeLicense, updateRechargeRequest, updateTicket, addTicketMessage, removeTicket,
    addShopItem, removeShopItem, updateUser, addAnnouncement, removeAnnouncement,
    addBoard, updateBoard, removeBoard, settings, updateSettings, fetchState,
    updatePost, removePost, removeComment, removeReview, kvConnected
  } = useStore();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'licenses' | 'users' | 'shop' | 'reviews' | 'tickets' | 'recharges' | 'announcements' | 'boards' | 'posts' | 'settings'>('dashboard');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white">접근 권한이 없습니다</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
          <ShieldAlert className="w-8 h-8 mr-3 text-red-500" />
          관리자 패널
        </h1>
        <p className="text-gray-400 mt-1">시스템의 모든 설정을 관리합니다.</p>
      </div>

      {kvConnected === false && (
        <div className="bg-red-500/20 border border-red-500/50 p-4 rounded-2xl flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-red-400 font-bold mb-1">데이터베이스(Vercel KV)가 연결되지 않았습니다!</h3>
            <p className="text-sm text-red-300 mb-2">
              현재 Vercel 환경에서 데이터베이스 없이 실행 중입니다. 이 상태에서는 서버가 재시작되거나 일정 시간이 지나면 <strong>모든 데이터(회원정보, 상점, 공지사항 등)가 초기화</strong>됩니다.
            </p>
            <ol className="text-sm text-red-300 list-decimal pl-4 space-y-1">
              <li>Vercel 대시보드 접속</li>
              <li>Storage 탭에서 Create Database 클릭 후 <strong>KV (Redis)</strong> 생성</li>
              <li>현재 프로젝트에 연결(Connect)</li>
              <li>프로젝트 재배포(Redeploy)</li>
            </ol>
          </div>
        </div>
      )}

      <div className="flex overflow-x-auto space-x-2 pb-2 custom-scrollbar">
        {[
          { id: 'dashboard', label: '대시보드', icon: Activity },
          { id: 'licenses', label: '라이센스 관리', icon: Key },
          { id: 'users', label: '유저 관리', icon: Users },
          { id: 'shop', label: '상점 관리', icon: ShoppingBag },
          { id: 'reviews', label: '구매후기 관리', icon: MessageSquare },
          { id: 'tickets', label: '문의 관리', icon: Ticket },
          { id: 'recharges', label: '충전 승인', icon: Banknote },
          { id: 'announcements', label: '공지 관리', icon: Megaphone },
          { id: 'boards', label: '게시판 관리', icon: LayoutList },
          { id: 'posts', label: '게시글 관리', icon: FileText },
          { id: 'settings', label: '패널 설정', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-6 rounded-3xl min-h-[500px]"
      >
        {activeTab === 'dashboard' && (
          <DashboardOverview 
            users={users} 
            tickets={tickets} 
            rechargeRequests={rechargeRequests} 
            shopItems={shopItems} 
            kvConnected={kvConnected}
          />
        )}
        {activeTab === 'licenses' && <LicenseManager licenses={licenses} addLicense={addLicense} removeLicense={removeLicense} />}
        {activeTab === 'users' && <UserManager users={users} updateUser={updateUser} />}
        {activeTab === 'shop' && <ShopManager shopItems={shopItems} addShopItem={addShopItem} removeShopItem={removeShopItem} />}
        {activeTab === 'reviews' && <ReviewManager shopItems={shopItems} removeReview={removeReview} users={users} />}
        {activeTab === 'tickets' && <TicketManager tickets={tickets} updateTicket={updateTicket} removeTicket={removeTicket} users={users} addTicketMessage={addTicketMessage} currentUser={currentUser} />}
        {activeTab === 'recharges' && <RechargeManager requests={rechargeRequests} updateRechargeRequest={updateRechargeRequest} users={users} />}
        {activeTab === 'announcements' && <AnnouncementManager announcements={announcements} addAnnouncement={addAnnouncement} removeAnnouncement={removeAnnouncement} />}
        {activeTab === 'boards' && <BoardManager boards={boards} addBoard={addBoard} updateBoard={updateBoard} removeBoard={removeBoard} />}
        {activeTab === 'posts' && <PostManager posts={posts} users={users} boards={boards} updatePost={updatePost} removePost={removePost} removeComment={removeComment} />}
        {activeTab === 'settings' && <SettingsManager settings={settings} updateSettings={updateSettings} />}
      </motion.div>
    </div>
  );
}

function DashboardOverview({ users, tickets, rechargeRequests, shopItems, kvConnected }: any) {
  const pendingTickets = tickets.filter((t: any) => t.status === '대기중').length;
  const pendingRecharges = rechargeRequests.filter((r: any) => r.status === '대기중').length;
  const totalPoints = users.reduce((acc: number, user: any) => acc + user.points, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">총 유저 수</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white">{users.length.toLocaleString()}명</div>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">대기중인 문의</span>
            <Ticket className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold text-white">{pendingTickets}건</div>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">충전 대기</span>
            <Banknote className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">{pendingRecharges}건</div>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">총 발행 포인트</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white">{totalPoints.toLocaleString()} P</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-black/30 p-6 rounded-2xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <Server className="w-5 h-5 mr-2 text-gray-400" />
            시스템 상태
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">서버 상태</span>
              <span className="text-emerald-400 flex items-center">
                <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
                정상 가동 중
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">데이터베이스</span>
              {kvConnected ? (
                <span className="text-emerald-400">연결됨 (Vercel KV)</span>
              ) : (
                <span className="text-red-400 font-bold">미연결 (초기화 위험)</span>
              )}
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">마지막 업데이트</span>
              <span className="text-gray-300">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-black/30 p-6 rounded-2xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-gray-400" />
            최근 활동
          </h3>
          <div className="space-y-3">
            {/* Mock activity log - in real app, this would come from a log store */}
            <div className="text-sm text-gray-400">
              <span className="text-blue-400 font-bold">[SYSTEM]</span> 관리자 패널이 로드되었습니다.
            </div>
            <div className="text-sm text-gray-400">
              <span className="text-emerald-400 font-bold">[INFO]</span> 실시간 데이터 동기화가 활성화되었습니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnnouncementManager({ announcements, addAnnouncement, removeAnnouncement }: any) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleCreate = () => {
    if (!title || !content) return;
    addAnnouncement({
      id: `ann-${Date.now()}`,
      title,
      content,
      createdAt: Date.now()
    });
    setTitle('');
    setContent('');
    toast.success('공지가 등록되었습니다.');
    playSound('notification');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 bg-black/30 p-4 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs text-gray-400 mb-1">공지 제목</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">공지 내용</label>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={3} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white resize-none" />
        </div>
        <button onClick={handleCreate} className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">
          공지 등록
        </button>
      </div>

      <div className="space-y-4">
        {announcements.map((a: any) => (
          <div key={a.id} className="p-4 bg-white/5 border border-white/10 rounded-xl flex justify-between items-start">
            <div>
              <h3 className="font-bold text-white">{a.title}</h3>
              <p className="text-sm text-gray-300 mt-1 whitespace-pre-wrap">{a.content}</p>
              <div className="text-xs text-gray-500 mt-2">{new Date(a.createdAt).toLocaleString('ko-KR')}</div>
            </div>
            <button onClick={() => removeAnnouncement(a.id)} className="text-red-400 hover:text-red-300 text-sm whitespace-nowrap ml-4">삭제</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function BoardManager({ boards, addBoard, updateBoard, removeBoard }: any) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [minRank, setMinRank] = useState('뉴비');

  const handleCreate = () => {
    if (!name || !description) return;
    addBoard({
      id: `board-${Date.now()}`,
      name,
      description,
      minRank
    });
    setName('');
    setDescription('');
    setMinRank('뉴비');
    toast.success('게시판이 생성되었습니다.');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-black/30 p-4 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs text-gray-400 mb-1">게시판 이름</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">설명</label>
          <input type="text" value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">최소 랭크</label>
          <select value={minRank} onChange={e => setMinRank(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white">
            <option value="뉴비">뉴비</option>
            <option value="탐험가">탐험가</option>
            <option value="엘리트">엘리트</option>
            <option value="챔피언">챔피언</option>
            <option value="마스터">마스터</option>
            <option value="Reborn">Reborn</option>
          </select>
        </div>
        <button onClick={handleCreate} className="lg:col-span-4 w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">
          게시판 생성
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-300">
          <thead className="text-xs text-gray-400 uppercase bg-white/5">
            <tr>
              <th className="px-4 py-3 rounded-tl-lg">이름</th>
              <th className="px-4 py-3">설명</th>
              <th className="px-4 py-3">최소 랭크</th>
              <th className="px-4 py-3 rounded-tr-lg">관리</th>
            </tr>
          </thead>
          <tbody>
            {boards.map((b: any) => (
              <tr key={b.id} className="border-b border-white/5">
                <td className="px-4 py-3 font-bold text-white">{b.name}</td>
                <td className="px-4 py-3">{b.description}</td>
                <td className="px-4 py-3 text-purple-400">{b.minRank}</td>
                <td className="px-4 py-3">
                  <button onClick={() => removeBoard(b.id)} className="text-red-400 hover:text-red-300">삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReviewManager({ shopItems, removeReview, users }: any) {
  // Flatten all reviews from all items
  const allReviews = shopItems.flatMap((item: any) => 
    (item.reviews || []).map((review: any) => ({
      ...review,
      itemName: item.name,
      itemId: item.id
    }))
  ).sort((a: any, b: any) => b.createdAt - a.createdAt);

  const getUser = (id: string) => users.find((u: any) => u.id === id);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white flex items-center">
        <MessageSquare className="w-5 h-5 mr-2 text-purple-400" />
        구매후기 관리
      </h2>

      <div className="space-y-4">
        {allReviews.length === 0 ? (
          <div className="text-center py-12 text-gray-500 glass rounded-2xl">
            작성된 구매후기가 없습니다.
          </div>
        ) : (
          allReviews.map((review: any) => {
            const author = getUser(review.userId);
            return (
              <div key={review.id} className="bg-black/30 p-5 rounded-2xl border border-white/5 relative group">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white">{author?.username || '알 수 없음'}</span>
                      <span className="text-xs text-gray-500">({review.userId.substring(0, 8)})</span>
                      <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                        {review.itemName}
                      </span>
                    </div>
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-yellow-400' : 'text-gray-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-500">
                      {new Date(review.createdAt).toLocaleString()}
                    </span>
                    <button
                      onClick={() => {
                        if (confirm('이 구매후기를 삭제하시겠습니까?')) {
                          removeReview(review.itemId, review.id);
                          toast.success('구매후기가 삭제되었습니다.');
                        }
                      }}
                      className="text-red-400 hover:text-red-300 transition-colors p-1"
                      title="후기 삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-300 whitespace-pre-wrap">{review.content}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function PostManager({ posts, users, boards, updatePost, removePost, removeComment }: any) {
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const handleExpand = (post: any) => {
    if (expandedPostId === post.id) {
      setExpandedPostId(null);
      setEditMode(false);
    } else {
      setExpandedPostId(post.id);
      setEditTitle(post.title);
      setEditContent(post.content);
      setEditMode(false);
    }
  };

  const handleSave = (postId: string) => {
    updatePost(postId, { title: editTitle, content: editContent });
    setEditMode(false);
    toast.success('게시글이 수정되었습니다.');
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    if (confirm('정말로 이 댓글을 삭제하시겠습니까?')) {
      removeComment(postId, commentId);
      toast.success('댓글이 삭제되었습니다.');
    }
  };

  return (
    <div className="space-y-4">
      {posts.sort((a: any, b: any) => b.createdAt - a.createdAt).map((post: any) => {
        const author = users.find((u: any) => u.id === post.userId);
        const board = boards.find((b: any) => b.id === post.boardId);
        const isExpanded = expandedPostId === post.id;

        return (
          <div key={post.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div 
              className="p-4 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => handleExpand(post)}
            >
              <div>
                <div className="font-bold text-white flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-400">
                    {board?.name || '알 수 없음'}
                  </span>
                  {post.title}
                </div>
                <div className="text-xs text-gray-400 mt-1 flex items-center gap-3">
                  <span>작성자: {author?.name || '알 수 없음'}</span>
                  <span>{new Date(post.createdAt).toLocaleString('ko-KR')}</span>
                  <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.likes?.length || 0}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {post.comments?.length || 0}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.views?.length || 0}</span>
                </div>
              </div>
              <div className="flex space-x-2" onClick={e => e.stopPropagation()}>
                <button 
                  onClick={() => {
                    if (confirm('정말로 이 게시글을 삭제하시겠습니까?')) {
                      removePost(post.id);
                      toast.success('게시글이 삭제되었습니다.');
                    }
                  }} 
                  className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="border-t border-white/10 bg-black/20 p-4 space-y-4">
                {editMode ? (
                  <div className="space-y-3">
                    <input 
                      value={editTitle} 
                      onChange={e => setEditTitle(e.target.value)} 
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                    />
                    <textarea 
                      value={editContent} 
                      onChange={e => setEditContent(e.target.value)} 
                      rows={5}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white resize-none"
                    />
                    <div className="flex gap-2">
                      <button onClick={() => handleSave(post.id)} className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm">저장</button>
                      <button onClick={() => setEditMode(false)} className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-lg text-sm">취소</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-white">{post.title}</h3>
                      <button onClick={() => setEditMode(true)} className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1">
                        <Edit className="w-3 h-3" /> 수정
                      </button>
                    </div>
                    <p className="text-gray-300 whitespace-pre-wrap text-sm bg-black/30 p-3 rounded-lg border border-white/5">
                      {post.content}
                    </p>
                  </div>
                )}

                <div className="border-t border-white/10 pt-4">
                  <h4 className="font-bold text-sm text-gray-400 mb-3 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> 댓글 관리 ({post.comments?.length || 0})
                  </h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                    {post.comments?.map((comment: any) => {
                      const commentAuthor = users.find((u: any) => u.id === comment.userId);
                      return (
                        <div key={comment.id} className="flex justify-between items-start bg-white/5 p-3 rounded-lg">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-bold text-gray-300">{commentAuthor?.name || '알 수 없음'}</span>
                              <span className="text-[10px] text-gray-500">{new Date(comment.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-gray-400">{comment.content}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteComment(post.id, comment.id)}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                    {(!post.comments || post.comments.length === 0) && (
                      <p className="text-gray-500 text-sm text-center py-2">댓글이 없습니다.</p>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4">
                  <h4 className="font-bold text-sm text-gray-400 mb-3 flex items-center gap-2">
                    <Eye className="w-4 h-4" /> 조회한 유저 ({post.views?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {post.views?.map((viewUserId: string) => {
                      const viewer = users.find((u: any) => u.id === viewUserId);
                      return (
                        <span key={viewUserId} className="text-xs bg-white/5 px-2 py-1 rounded text-gray-400 border border-white/5">
                          {viewer?.name || '알 수 없음'}
                        </span>
                      );
                    })}
                    {(!post.views || post.views.length === 0) && (
                      <p className="text-gray-500 text-sm">조회 기록이 없습니다.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function LicenseManager({ licenses, addLicense, removeLicense }: any) {
  const [duration, setDuration] = useState(1);
  const [unit, setUnit] = useState(24 * 60 * 60 * 1000); // default days
  const [type, setType] = useState<'standard' | 'admin'>('standard');

  const handleCreate = () => {
    const key = `RB-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    addLicense({
      key,
      durationMs: duration * unit,
      createdBy: 'admin',
      createdAt: Date.now(),
      usedBy: null,
      usedAt: null,
      type
    });
    toast.success(`${type === 'admin' ? '관리자' : '일반'} 라이센스가 생성되었습니다.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-end bg-black/30 p-4 rounded-2xl border border-white/5">
        <div>
          <label className="block text-xs text-gray-400 mb-1">기간</label>
          <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} className="w-24 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">단위</label>
          <select value={unit} onChange={e => setUnit(Number(e.target.value))} className="w-32 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white">
            <option value={1000}>초</option>
            <option value={60 * 1000}>분</option>
            <option value={60 * 60 * 1000}>시간</option>
            <option value={24 * 60 * 60 * 1000}>일</option>
            <option value={365 * 24 * 60 * 60 * 1000}>년</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">유형</label>
          <select value={type} onChange={e => setType(e.target.value as any)} className="w-32 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white">
            <option value="standard">일반</option>
            <option value="admin">관리자</option>
          </select>
        </div>
        <button onClick={handleCreate} className={`px-4 py-2 text-white rounded-lg transition-colors ${type === 'admin' ? 'bg-purple-600 hover:bg-purple-500' : 'bg-red-500 hover:bg-red-600'}`}>
          {type === 'admin' ? '관리자 키 생성' : '라이센스 생성'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-300">
          <thead className="text-xs text-gray-400 uppercase bg-white/5">
            <tr>
              <th className="px-4 py-3 rounded-tl-lg">키</th>
              <th className="px-4 py-3">유형</th>
              <th className="px-4 py-3">기간</th>
              <th className="px-4 py-3">상태</th>
              <th className="px-4 py-3 rounded-tr-lg">관리</th>
            </tr>
          </thead>
          <tbody>
            {licenses.map((l: any) => (
              <tr key={l.key} className="border-b border-white/5">
                <td className="px-4 py-3 font-mono text-white">{l.key}</td>
                <td className="px-4 py-3">
                  {l.type === 'admin' ? (
                    <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded text-xs font-bold">ADMIN</span>
                  ) : (
                    <span className="bg-gray-500/20 text-gray-400 px-2 py-1 rounded text-xs">STANDARD</span>
                  )}
                </td>
                <td className="px-4 py-3">{Math.round(l.durationMs / (1000 * 60 * 60 * 24))}일</td>
                <td className="px-4 py-3">
                  {l.usedBy ? <span className="text-red-400">사용됨</span> : <span className="text-emerald-400">미사용</span>}
                </td>
                <td className="px-4 py-3">
                  {l.key !== 'Mk2010047xys!!!!' && (
                    <button onClick={() => removeLicense(l.key)} className="text-red-400 hover:text-red-300">삭제</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UserManager({ users, updateUser }: any) {
  const handlePoints = (userId: string, currentPoints: number, action: 'add' | 'sub' | 'set' | 'reset') => {
    let newPoints = currentPoints;
    if (action === 'reset') {
      newPoints = 0;
    } else {
      const amount = parseInt(prompt('포인트를 입력하세요:') || '0');
      if (isNaN(amount) || amount < 0) return;
      
      if (action === 'add') newPoints += amount;
      if (action === 'sub') newPoints = Math.max(0, newPoints - amount);
      if (action === 'set') newPoints = amount;
    }
    
    updateUser(userId, { points: newPoints });
    toast.success('포인트가 업데이트되었습니다.');
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-gray-300">
        <thead className="text-xs text-gray-400 uppercase bg-white/5">
          <tr>
            <th className="px-4 py-3 rounded-tl-lg">유저명</th>
            <th className="px-4 py-3">이메일</th>
            <th className="px-4 py-3">포인트</th>
            <th className="px-4 py-3">랭크</th>
            <th className="px-4 py-3">상태</th>
            <th className="px-4 py-3 rounded-tr-lg">관리</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u: any) => (
            <tr key={u.id} className="border-b border-white/5">
              <td className="px-4 py-3 font-bold text-white">{u.name}</td>
              <td className="px-4 py-3">{u.email}</td>
              <td className="px-4 py-3">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-purple-400">{u.points.toLocaleString()}</span>
                  <div className="flex space-x-1">
                    <button onClick={() => handlePoints(u.id, u.points, 'add')} className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/30 text-[10px]">+</button>
                    <button onClick={() => handlePoints(u.id, u.points, 'sub')} className="px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 text-[10px]">-</button>
                    <button onClick={() => handlePoints(u.id, u.points, 'set')} className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500/30 text-[10px]">설정</button>
                    <button onClick={() => handlePoints(u.id, u.points, 'reset')} className="px-1.5 py-0.5 bg-gray-500/20 text-gray-400 rounded hover:bg-gray-500/30 text-[10px]">초기화</button>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <select 
                  value={u.rank} 
                  onChange={(e) => updateUser(u.id, { rank: e.target.value as any })}
                  className="bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                >
                  <option value="뉴비">뉴비</option>
                  <option value="탐험가">탐험가</option>
                  <option value="엘리트">엘리트</option>
                  <option value="챔피언">챔피언</option>
                  <option value="마스터">마스터</option>
                  <option value="Reborn">Reborn</option>
                </select>
              </td>
              <td className="px-4 py-3">
                {u.isBanned ? <span className="text-red-400">차단됨</span> : <span className="text-emerald-400">정상</span>}
                {u.isMuted && <span className="ml-2 text-yellow-400">채팅금지</span>}
              </td>
              <td className="px-4 py-3 flex space-x-2">
                <button onClick={() => updateUser(u.id, { isBanned: !u.isBanned })} className={`px-3 py-1 rounded-lg text-xs ${u.isBanned ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                  {u.isBanned ? '차단 해제' : '접속 차단'}
                </button>
                <button onClick={() => updateUser(u.id, { isMuted: !u.isMuted })} className={`px-3 py-1 rounded-lg text-xs ${u.isMuted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  {u.isMuted ? '채팅금지 해제' : '채팅 금지'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ShopManager({ shopItems, addShopItem, removeShopItem }: any) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState(1000);
  const [stock, setStock] = useState(-1);
  const [category, setCategory] = useState<'item' | 'rank' | 'file' | 'link' | 'text'>('item');
  const [value, setValue] = useState('');
  const [oneTimePurchase, setOneTimePurchase] = useState(false);

  const handleCreate = () => {
    addShopItem({
      id: `item-${Date.now()}`,
      name,
      description: desc,
      price,
      stock,
      image: `https://picsum.photos/seed/${Date.now()}/400/300`,
      category,
      value: value || undefined,
      oneTimePurchase
    });
    setName(''); setDesc(''); setPrice(1000); setStock(-1);
    setCategory('item'); setValue(''); setOneTimePurchase(false);
    toast.success('상품이 추가되었습니다.');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-black/30 p-4 rounded-2xl border border-white/5">
        <div className="lg:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">상품명</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div className="lg:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">설명</label>
          <input type="text" value={desc} onChange={e => setDesc(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">가격</label>
          <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">재고 (-1 무제한)</label>
          <input type="number" value={stock} onChange={e => setStock(Number(e.target.value))} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">유형</label>
          <select value={category} onChange={e => setCategory(e.target.value as any)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white">
            <option value="item">일반 아이템</option>
            <option value="rank">랭크</option>
            <option value="file">파일 다운로드</option>
            <option value="link">링크 이동</option>
            <option value="text">텍스트 (코드 등)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">
            {category === 'rank' ? '랭크 이름 (예: VIP)' :
             category === 'file' ? '파일 URL' :
             category === 'link' ? '이동할 URL' :
             category === 'text' ? '표시할 텍스트' :
             '값 (선택사항)'}
          </label>
          {category === 'rank' ? (
            <select value={value} onChange={e => setValue(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white">
              <option value="">선택하세요</option>
              <option value="뉴비">뉴비</option>
              <option value="탐험가">탐험가</option>
              <option value="엘리트">엘리트</option>
              <option value="챔피언">챔피언</option>
              <option value="마스터">마스터</option>
              <option value="Reborn">Reborn</option>
            </select>
          ) : (
            <input type="text" value={value} onChange={e => setValue(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white" />
          )}
        </div>
        <div className="flex items-center h-10">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input type="checkbox" checked={oneTimePurchase} onChange={e => setOneTimePurchase(e.target.checked)} className="rounded border-gray-600 text-red-500 focus:ring-red-500 bg-black/50" />
            <span className="text-sm text-gray-300">1회 구매 제한</span>
          </label>
        </div>
        <button onClick={handleCreate} className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">
          상품 추가
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-300">
          <thead className="text-xs text-gray-400 uppercase bg-white/5">
            <tr>
              <th className="px-4 py-3 rounded-tl-lg">상품명</th>
              <th className="px-4 py-3">유형</th>
              <th className="px-4 py-3">가격</th>
              <th className="px-4 py-3">재고</th>
              <th className="px-4 py-3">1회 제한</th>
              <th className="px-4 py-3 rounded-tr-lg">관리</th>
            </tr>
          </thead>
          <tbody>
            {shopItems.map((i: any) => (
              <tr key={i.id} className="border-b border-white/5">
                <td className="px-4 py-3 text-white">
                  <div>{i.name}</div>
                  <div className="text-xs text-gray-500">{i.category === 'rank' ? `랭크: ${i.value}` : i.description}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    i.category === 'rank' ? 'bg-purple-500/20 text-purple-400' :
                    i.category === 'file' ? 'bg-blue-500/20 text-blue-400' :
                    i.category === 'link' ? 'bg-emerald-500/20 text-emerald-400' :
                    i.category === 'text' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {i.category.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono">{i.price.toLocaleString()}</td>
                <td className="px-4 py-3">{i.stock === -1 ? '무제한' : i.stock}</td>
                <td className="px-4 py-3">{i.oneTimePurchase ? 'O' : 'X'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => removeShopItem(i.id)} className="text-red-400 hover:text-red-300">삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TicketManager({ tickets, updateTicket, removeTicket, users, addTicketMessage, currentUser }: any) {
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const handleSendMessage = (ticketId: string) => {
    if (!message.trim()) return;
    addTicketMessage(ticketId, {
      senderId: currentUser.id,
      text: message,
      timestamp: Date.now()
    });
    setMessage('');
  };

  return (
    <div className="space-y-4">
      {tickets.sort((a:any, b:any) => b.createdAt - a.createdAt).map((t: any) => {
        const user = users.find((u:any) => u.id === t.userId);
        const isExpanded = expandedTicket === t.id;
        
        return (
          <div key={t.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="p-4 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors" onClick={() => setExpandedTicket(isExpanded ? null : t.id)}>
              <div>
                <div className="font-bold text-white flex items-center gap-2">
                  {t.title}
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                    t.status === '대기중' ? 'bg-yellow-500/20 text-yellow-400' :
                    t.status === '처리중' ? 'bg-blue-500/20 text-blue-400' :
                    t.status === '해결됨' ? 'bg-emerald-500/20 text-emerald-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {t.status}
                  </span>
                </div>
                <div className="text-xs text-gray-400 mt-1">작성자: {user?.name || '알 수 없음'} | {new Date(t.createdAt).toLocaleString('ko-KR')}</div>
              </div>
              <div className="flex space-x-2" onClick={e => e.stopPropagation()}>
                <button onClick={() => { updateTicket(t.id, { status: '대기중' }); toast.success('상태가 변경되었습니다.'); }} className="px-3 py-1 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 rounded-lg text-xs transition-colors">대기중</button>
                <button onClick={() => { updateTicket(t.id, { status: '처리중' }); toast.success('상태가 변경되었습니다.'); }} className="px-3 py-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg text-xs transition-colors">처리중</button>
                <button onClick={() => { updateTicket(t.id, { status: '해결됨' }); toast.success('상태가 변경되었습니다.'); }} className="px-3 py-1 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg text-xs transition-colors">해결됨</button>
                <button onClick={() => { updateTicket(t.id, { status: '거절됨' }); toast.success('상태가 변경되었습니다.'); }} className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs transition-colors">거절됨</button>
                <button onClick={() => { removeTicket(t.id); toast.success('문의가 삭제되었습니다.'); }} className="px-3 py-1 bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 rounded-lg text-xs transition-colors">삭제</button>
              </div>
            </div>
            
            {isExpanded && (
              <div className="border-t border-white/10 bg-black/20 p-4">
                <div className="mb-4">
                  <div className="text-xs text-gray-500 mb-1">문의 내용</div>
                  <div className="text-sm text-gray-300 bg-black/30 p-3 rounded-lg whitespace-pre-wrap">{t.reason}</div>
                </div>
                
                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                  {t.messages.map((m: any, idx: number) => {
                    const isMe = m.senderId === currentUser.id;
                    const sender = users.find((u:any) => u.id === m.senderId);
                    return (
                      <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-gray-400">{sender?.name || '알 수 없음'}</span>
                          <span className="text-[10px] text-gray-500">{new Date(m.timestamp).toLocaleTimeString('ko-KR')}</span>
                        </div>
                        <div className={`px-3 py-2 rounded-xl text-sm max-w-[80%] whitespace-pre-wrap ${
                          isMe ? 'bg-red-500/20 text-red-100 rounded-tr-none' : 'bg-white/10 text-gray-200 rounded-tl-none'
                        }`}>
                          {m.text}
                        </div>
                      </div>
                    );
                  })}
                  {t.messages.length === 0 && (
                    <div className="text-center text-xs text-gray-500 py-4">아직 대화 내역이 없습니다.</div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendMessage(t.id)}
                    placeholder="답변을 입력하세요..."
                    className="flex-1 bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500/50"
                  />
                  <button 
                    onClick={() => handleSendMessage(t.id)}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors"
                  >
                    전송
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function RechargeManager({ requests, updateRechargeRequest, users }: any) {
  const pending = requests.filter((r:any) => r.status === '대기중');
  const done = requests.filter((r:any) => r.status !== '대기중');

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white mb-4">대기중인 요청</h3>
        <div className="space-y-2">
          {pending.length === 0 && <p className="text-gray-500 text-sm">대기중인 요청이 없습니다.</p>}
          {pending.map((r: any) => {
            const user = users.find((u:any) => u.id === r.userId);
            return (
              <div key={r.id} className="p-4 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">{r.amount.toLocaleString()} 원</div>
                  <div className="text-xs text-gray-400 mt-1">입금자: {r.depositorName} | 유저: {user?.name}</div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => { updateRechargeRequest(r.id, '승인됨'); toast.success('승인되었습니다.'); }} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm">승인</button>
                  <button onClick={() => { updateRechargeRequest(r.id, '거절됨'); toast.success('거절되었습니다.'); }} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm">거절</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-white mb-4 mt-8">처리된 내역</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
          {done.map((r: any) => (
            <div key={r.id} className="p-3 bg-black/30 border border-white/5 rounded-xl flex justify-between items-center opacity-70">
              <div>
                <div className="font-bold text-white text-sm">{r.amount.toLocaleString()} 원</div>
                <div className="text-xs text-gray-400 mt-1">입금자: {r.depositorName}</div>
              </div>
              <div className={`text-xs font-bold ${r.status === '승인됨' ? 'text-emerald-400' : 'text-red-400'}`}>
                {r.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsManager({ settings, updateSettings }: any) {
  const [formData, setFormData] = useState(settings);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    updateSettings(formData);
    toast.success('설정이 저장되었습니다.');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="space-y-4 bg-black/30 p-6 rounded-2xl border border-white/5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">사이트 이름</label>
          <input 
            type="text" 
            name="siteName"
            value={formData?.siteName || ''} 
            onChange={handleChange} 
            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">사이트 설명</label>
          <input 
            type="text" 
            name="siteDescription"
            value={formData?.siteDescription || ''} 
            onChange={handleChange} 
            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">테마 컬러 (Tailwind Color Name)</label>
          <input 
            type="text" 
            name="themeColor"
            value={formData?.themeColor || ''} 
            onChange={handleChange} 
            placeholder="purple, blue, emerald, red..."
            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">상점 배너 이미지 URL</label>
          <input 
            type="text" 
            name="shopBanner"
            value={formData?.shopBanner || ''} 
            onChange={handleChange} 
            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white" 
          />
        </div>
        <button onClick={handleSave} className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium transition-colors mt-4">
          설정 저장
        </button>
      </div>
    </div>
  );
}