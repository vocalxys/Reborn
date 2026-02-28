'use client';

import { useState, useRef, use } from 'react';
import { useStore, Rank, Comment } from '@/lib/store';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Edit3, Lock, Image as ImageIcon, Video, X, Trash2, Heart, Send } from 'lucide-react';
import { toast } from 'sonner';
import { playSound } from '@/lib/utils';

const RANK_ORDER: Record<Rank, number> = {
  '뉴비': 0,
  '탐험가': 1,
  '엘리트': 2,
  '챔피언': 3,
  '마스터': 4,
  'Reborn': 5,
};

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: boardId } = use(params);
  const { posts, currentUser, addPost, removePost, likePost, addComment, removeComment, users, boards } = useStore();
  const [isWriting, setIsWriting] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>();
  const [mediaType, setMediaType] = useState<'image' | 'video' | undefined>();
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!currentUser) return null;

  const board = boards.find(b => b.id === boardId);
  if (!board) {
    return <div className="text-center py-20 text-gray-400">존재하지 않는 게시판입니다.</div>;
  }

  const canWrite = RANK_ORDER[currentUser.rank] >= RANK_ORDER[board.minRank] && !currentUser.isMuted;
  const boardPosts = posts.filter(p => p.boardId === boardId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1 * 1024 * 1024) {
      alert('파일 크기는 1MB를 초과할 수 없습니다.');
      return;
    }

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      alert('이미지 또는 동영상 파일만 업로드 가능합니다.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaUrl(reader.result as string);
      setMediaType(isVideo ? 'video' : 'image');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !canWrite) return;

    addPost({
      id: `post-${Date.now()}`,
      boardId,
      userId: currentUser.id,
      title,
      content,
      mediaUrl,
      mediaType,
      createdAt: Date.now(),
      likes: [],
      comments: [],
      views: [],
    });

    setIsWriting(false);
    setTitle('');
    setContent('');
    setMediaUrl(undefined);
    setMediaType(undefined);
    toast.success('게시글이 등록되었습니다.');
    playSound('notification');
  };

  const handleLike = (postId: string) => {
    likePost(postId, currentUser.id);
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId];
    if (!text?.trim() || !canWrite) return;

    addComment(postId, {
      id: `comment-${Date.now()}`,
      userId: currentUser.id,
      content: text,
      createdAt: Date.now(),
    });

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    toast.success('댓글이 등록되었습니다.');
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => {
      const newState = { ...prev, [postId]: !prev[postId] };
      if (newState[postId]) {
        // When expanding, count as a view
        useStore.getState().viewPost(postId, currentUser.id);
      }
      return newState;
    });
  };

  const getUser = (id: string) => users.find(u => u.id === id) || (currentUser.id === id ? currentUser : null);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
            <MessageSquare className="w-8 h-8 mr-3 text-pink-400" />
            {board.name}
          </h1>
          <p className="text-gray-400 mt-1">{board.description} ({board.minRank} 랭크 이상 글쓰기 가능)</p>
        </div>
        
        {canWrite ? (
          <button
            onClick={() => setIsWriting(!isWriting)}
            className="flex items-center px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl transition-colors"
          >
            {isWriting ? '취소' : <><Edit3 className="w-4 h-4 mr-2" /> 글쓰기</>}
          </button>
        ) : (
          <div className="flex items-center px-4 py-2 bg-white/5 border border-white/10 text-gray-400 rounded-xl cursor-not-allowed">
            <Lock className="w-4 h-4 mr-2" /> {currentUser.isMuted ? '글쓰기 차단됨' : '글쓰기 권한 없음'}
          </div>
        )}
      </div>

      {isWriting && canWrite && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass p-6 rounded-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목을 입력하세요"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500/50 text-lg font-bold"
                required
              />
            </div>
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="내용을 입력하세요"
                rows={6}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500/50 resize-none"
                required
              />
            </div>

            {mediaUrl ? (
              <div className="relative rounded-xl overflow-hidden bg-black/50 border border-white/10 p-2">
                <button
                  type="button"
                  onClick={() => { setMediaUrl(undefined); setMediaType(undefined); }}
                  className="absolute top-4 right-4 p-1 bg-black/50 hover:bg-black/80 rounded-full text-white z-10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                {mediaType === 'video' ? (
                  <video src={mediaUrl} controls className="w-full max-h-96 object-contain rounded-lg" />
                ) : (
                  <img src={mediaUrl} alt="Upload preview" className="w-full max-h-96 object-contain rounded-lg" />
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-gray-300 transition-colors"
                >
                  <ImageIcon className="w-4 h-4 mr-2" /> 사진 첨부
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-gray-300 transition-colors"
                >
                  <Video className="w-4 h-4 mr-2" /> 동영상 첨부
                </button>
                <span className="text-xs text-gray-500">최대 1MB</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl transition-colors"
              >
                등록하기
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="space-y-4">
        {boardPosts.length === 0 ? (
          <div className="py-12 text-center text-gray-400 glass rounded-2xl">
            등록된 게시글이 없습니다.
          </div>
        ) : (
          boardPosts.map((post) => {
            const author = getUser(post.userId);
            const isAdmin = currentUser.role === 'admin';
            const isLiked = post.likes?.includes(currentUser.id);
            const comments = post.comments || [];
            const isCommentsExpanded = expandedComments[post.id];

            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass p-6 rounded-2xl relative group"
              >
                {isAdmin && (
                  <button 
                    onClick={() => { removePost(post.id); toast.success('게시글이 삭제되었습니다.'); }}
                    className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="flex items-center space-x-3 mb-4">
                  {author?.avatar ? (
                    <img src={author.avatar} alt="avatar" className="w-10 h-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white/10" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-white">{author?.name || '알 수 없음'}</div>
                    <div className="text-xs text-pink-400">{author?.rank || '뉴비'}</div>
                  </div>
                  <div className="text-xs text-gray-500 ml-auto">
                    {new Date(post.createdAt).toLocaleString('ko-KR')}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 pr-10">{post.title}</h3>
                <p className="text-gray-300 whitespace-pre-wrap mb-4">{post.content}</p>
                
                {post.mediaUrl && (
                  <div className="mb-4 rounded-xl overflow-hidden bg-black/20 border border-white/5">
                    {post.mediaType === 'video' ? (
                      <video src={post.mediaUrl} controls className="w-full max-h-[500px] object-contain" />
                    ) : (
                      <img src={post.mediaUrl} alt="Post media" className="w-full max-h-[500px] object-contain" />
                    )}
                  </div>
                )}
                
                <div className="flex items-center space-x-4 border-t border-white/10 pt-4 mt-4">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center space-x-1.5 text-sm transition-colors ${isLiked ? 'text-pink-500' : 'text-gray-400 hover:text-pink-400'}`}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span>{post.likes?.length || 0}</span>
                  </button>
                  <button 
                    onClick={() => toggleComments(post.id)}
                    className="flex items-center space-x-1.5 text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span>{comments.length}</span>
                  </button>
                </div>

                <AnimatePresence>
                  {isCommentsExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 space-y-4 overflow-hidden"
                    >
                      <div className="space-y-3 pl-4 border-l-2 border-white/10">
                        {comments.map((comment) => {
                          const commentAuthor = getUser(comment.userId);
                          return (
                            <div key={comment.id} className="group relative bg-black/20 p-3 rounded-xl">
                              {(isAdmin || comment.userId === currentUser.id) && (
                                <button 
                                  onClick={() => { removeComment(post.id, comment.id); toast.success('댓글이 삭제되었습니다.'); }}
                                  className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="text-xs font-bold text-white">{commentAuthor?.name || '알 수 없음'}</span>
                                <span className="text-[10px] text-pink-400">{commentAuthor?.rank || '뉴비'}</span>
                                <span className="text-[10px] text-gray-500">{new Date(comment.createdAt).toLocaleString('ko-KR')}</span>
                              </div>
                              <p className="text-sm text-gray-300">{comment.content}</p>
                            </div>
                          );
                        })}
                        {comments.length === 0 && (
                          <div className="text-xs text-gray-500 py-2">아직 댓글이 없습니다.</div>
                        )}
                      </div>

                      {canWrite && (
                        <div className="flex gap-2 pl-4">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && handleCommentSubmit(post.id)}
                            placeholder="댓글을 입력하세요..."
                            className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-pink-500/50"
                          />
                          <button
                            onClick={() => handleCommentSubmit(post.id)}
                            className="p-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl transition-colors"
                          >
                            <Send className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
