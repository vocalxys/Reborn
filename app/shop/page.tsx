'use client';

import { useState } from 'react';
import { useStore, ShopItem, Review } from '@/lib/store';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Coins, Check, X, AlertTriangle, Star, MessageSquare } from 'lucide-react';
import Image from 'next/image';
import { playSound } from '@/lib/utils';
import { toast } from 'sonner';

export default function ShopPage() {
  const { shopItems, currentUser, buyItem, addReview } = useStore();
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [reviewItem, setReviewItem] = useState<ShopItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!currentUser) return null;

  const handleBuyClick = (item: ShopItem) => {
    if (item.oneTimePurchase && currentUser.purchases?.some(p => p.itemId === item.id)) {
      toast.error('이미 구매한 상품입니다.');
      playSound('error');
      return;
    }
    setSelectedItem(item);
    playSound('click');
  };

  const handleReviewClick = (item: ShopItem) => {
    setReviewItem(item);
    playSound('click');
  };

  const confirmBuy = async () => {
    if (!selectedItem) return;
    setIsProcessing(true);
    
    // Simulate processing delay for effect
    await new Promise(resolve => setTimeout(resolve, 1500));

    const success = await buyItem(selectedItem.id, currentUser.id);
    setIsProcessing(false);
    setSelectedItem(null);

    if (success) {
      toast.success('구매가 완료되었습니다!');
      playSound('success');
    } else {
      toast.error('포인트가 부족하거나 재고가 없습니다.');
      playSound('error');
    }
  };

  const handleAddReview = (itemId: string, rating: number, content: string) => {
    addReview(itemId, {
      id: `rev-${Date.now()}`,
      userId: currentUser.id,
      itemId,
      rating,
      content,
      createdAt: Date.now()
    });
    toast.success('리뷰가 등록되었습니다.');
    playSound('success');
  };

  return (
    <div className="space-y-8 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white tracking-tight flex items-center">
            <ShoppingCart className="w-8 h-8 mr-3 text-purple-400" />
            상점
          </h1>
          <p className="text-gray-400 mt-1">포인트를 사용하여 다양한 아이템을 구매하세요.</p>
        </div>
        <div className="glass px-4 py-2 rounded-xl flex items-center">
          <Coins className="w-5 h-5 text-yellow-400 mr-2" />
          <span className="font-mono font-bold">{currentUser.points.toLocaleString()} P</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shopItems.map((item, index) => {
          const isPurchased = item.oneTimePurchase && currentUser.purchases?.some(p => p.itemId === item.id);
          const averageRating = item.reviews?.length 
            ? item.reviews.reduce((acc, r) => acc + r.rating, 0) / item.reviews.length 
            : 0;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass rounded-2xl overflow-hidden flex flex-col group relative"
            >
              {item.category === 'rank' && (
                <div className="absolute top-2 right-2 z-10 bg-purple-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg">
                  RANK
                </div>
              )}
              <div className="relative h-48 w-full overflow-hidden">
                <Image 
                  src={item.image} 
                  alt={item.name} 
                  fill 
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                  <span className="font-mono font-bold text-yellow-400 bg-black/50 px-2 py-1 rounded-lg backdrop-blur-md">
                    {item.price.toLocaleString()} P
                  </span>
                  <span className="text-xs text-gray-300 bg-black/50 px-2 py-1 rounded-lg backdrop-blur-md">
                    재고: {item.stock === -1 ? '무제한' : item.stock}
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-white">{item.name}</h3>
                  <div className="flex items-center space-x-1 bg-white/5 px-2 py-1 rounded-lg cursor-pointer hover:bg-white/10 transition-colors" onClick={() => handleReviewClick(item)}>
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-gray-300">{averageRating.toFixed(1)} ({item.reviews?.length || 0})</span>
                  </div>
                </div>
                <p className="text-gray-400 text-sm flex-1 mb-4">{item.description}</p>
                
                {item.oneTimePurchase && (
                  <div className="flex items-center text-xs text-yellow-400 mb-4 bg-yellow-500/10 p-2 rounded-lg">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    1회 한정 구매 상품
                  </div>
                )}

                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => handleBuyClick(item)}
                    disabled={item.stock === 0 || currentUser.points < item.price || isPurchased}
                    className={`flex-1 py-3 rounded-xl font-medium transition-all duration-200 border ${
                      isPurchased 
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 cursor-not-allowed'
                        : item.stock === 0 
                          ? 'bg-gray-500/20 text-gray-400 border-gray-500/30 cursor-not-allowed'
                          : 'bg-white/10 hover:bg-white/20 text-white border-white/10 hover:border-white/30'
                    }`}
                  >
                    {isPurchased ? '구매 완료' : item.stock === 0 ? '품절' : '구매하기'}
                  </button>
                  <button 
                    onClick={() => handleReviewClick(item)}
                    className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
        {shopItems.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-400 glass rounded-2xl">
            등록된 상품이 없습니다.
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <PurchaseModal 
            item={selectedItem} 
            onClose={() => setSelectedItem(null)} 
            onConfirm={confirmBuy} 
            isProcessing={isProcessing} 
          />
        )}
        {reviewItem && (
          <ReviewModal 
            item={reviewItem} 
            onClose={() => setReviewItem(null)} 
            currentUser={currentUser}
            onAddReview={handleAddReview}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function PurchaseModal({ item, onClose, onConfirm, isProcessing }: any) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#1a1b1e] border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
      >
        {isProcessing && (
          <div className="absolute inset-0 z-10 bg-black/60 flex flex-col items-center justify-center">
            <div className="w-16 h-1 bg-gray-700 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-500"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            </div>
            <p className="text-emerald-400 text-sm mt-4 font-mono animate-pulse">Processing Transaction...</p>
          </div>
        )}

        <h2 className="text-2xl font-bold text-white mb-2">구매 확인</h2>
        <p className="text-gray-400 mb-6">정말로 이 아이템을 구매하시겠습니까?</p>

        <div className="bg-white/5 rounded-xl p-4 mb-6 flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
            <Image src={item.image} alt={item.name} fill className="object-cover" />
          </div>
          <div>
            <h3 className="font-bold text-white">{item.name}</h3>
            <div className="text-yellow-400 font-mono">{item.price.toLocaleString()} P</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors"
            disabled={isProcessing}
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            disabled={isProcessing}
          >
            <Check className="w-4 h-4" />
            구매 확정
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ReviewModal({ item, onClose, currentUser, onAddReview }: any) {
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  
  const hasPurchased = currentUser.purchases?.some((p: any) => p.itemId === item.id);
  const hasReviewed = item.reviews?.some((r: any) => r.userId === currentUser.id);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onAddReview(item.id, rating, content);
    setContent('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#1a1b1e] border border-white/10 rounded-3xl p-6 max-w-lg w-full shadow-2xl max-h-[80vh] flex flex-col"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-purple-400" />
            상품 리뷰
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 mb-6 pr-2">
          {(!item.reviews || item.reviews.length === 0) ? (
            <div className="text-center py-8 text-gray-500">
              아직 작성된 리뷰가 없습니다.
            </div>
          ) : (
            item.reviews.map((review: Review) => (
              <div key={review.id} className="bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-[10px] font-bold text-white">
                      {review.userId.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-yellow-400' : 'text-gray-600'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-300">{review.content}</p>
              </div>
            ))
          )}
        </div>

        {hasPurchased && !hasReviewed ? (
          <div className="bg-black/30 p-4 rounded-xl border border-white/5">
            <h3 className="text-sm font-bold text-white mb-3">리뷰 작성하기</h3>
            <div className="flex gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)} className="focus:outline-none">
                  <Star className={`w-5 h-5 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="상품에 대한 솔직한 리뷰를 남겨주세요."
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm text-white resize-none mb-3 focus:outline-none focus:border-purple-500/50"
              rows={3}
            />
            <button
              onClick={handleSubmit}
              disabled={!content.trim()}
              className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              리뷰 등록
            </button>
          </div>
        ) : !hasPurchased ? (
          <div className="text-center text-sm text-gray-500 py-2">
            상품을 구매한 후 리뷰를 작성할 수 있습니다.
          </div>
        ) : (
          <div className="text-center text-sm text-emerald-400 py-2">
            이미 리뷰를 작성하셨습니다.
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
