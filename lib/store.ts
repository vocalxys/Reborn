import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Rank = '뉴비' | '탐험가' | '엘리트' | '챔피언' | '마스터' | 'Reborn';

export interface Review {
  id: string;
  userId: string;
  itemId: string;
  rating: number;
  content: string;
  createdAt: number;
}

export interface Purchase {
  id: string;
  userId: string;
  itemId: string;
  itemName: string;
  price: number;
  purchasedAt: number;
  category: 'item' | 'rank' | 'file' | 'link' | 'text';
  value?: string;
}

export interface User {
  id: string;
  username?: string;
  password?: string;
  name: string;
  email: string;
  avatar: string;
  rank: Rank;
  points: number;
  role: 'user' | 'admin';
  licenseKey: string | null;
  licenseExpiry: number | null;
  isBanned: boolean;
  isMuted: boolean;
  purchases: Purchase[];
}

export interface License {
  key: string;
  durationMs: number;
  createdBy: string;
  createdAt: number;
  usedBy: string | null;
  usedAt: number | null;
  type: 'standard' | 'admin';
}

export interface Ticket {
  id: string;
  userId: string;
  title: string;
  reason: string;
  status: '대기중' | '처리중' | '해결됨' | '거절됨';
  createdAt: number;
  messages: { senderId: string; text: string; timestamp: number }[];
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: 'item' | 'rank' | 'file' | 'link' | 'text';
  value?: string; // Rank name, File URL, Link URL, or Text content
  oneTimePurchase: boolean;
  reviews: Review[];
}

export interface RechargeRequest {
  id: string;
  userId: string;
  amount: number;
  depositorName: string;
  status: '대기중' | '승인됨' | '거절됨';
  createdAt: number;
  type: '자동' | '수동';
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: number;
}

export interface Post {
  id: string;
  boardId: string;
  userId: string;
  title: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  createdAt: number;
  likes: string[]; // User IDs
  comments: Comment[];
  views: string[]; // User IDs
}

export interface AppSettings {
  siteName: string;
  siteDescription: string;
  themeColor: string;
  shopBanner: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: number;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  minRank: Rank;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  licenses: License[];
  tickets: Ticket[];
  shopItems: ShopItem[];
  rechargeRequests: RechargeRequest[];
  posts: Post[];
  announcements: Announcement[];
  boards: Board[];
  settings: AppSettings;
  kvConnected?: boolean;
  
  fetchState: () => Promise<void>;
  setCurrentUser: (user: User | null) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  
  addLicense: (license: License) => void;
  removeLicense: (key: string) => void;
  activateLicense: (key: string, userId: string) => boolean;
  
  addTicket: (ticket: Ticket) => void;
  updateTicket: (id: string, data: Partial<Ticket>) => void;
  removeTicket: (id: string) => void;
  addTicketMessage: (id: string, message: { senderId: string; text: string; timestamp: number }) => void;
  
  addShopItem: (item: ShopItem) => void;
  updateShopItem: (id: string, data: Partial<ShopItem>) => void;
  removeShopItem: (id: string) => void;
  buyItem: (itemId: string, userId: string) => boolean;
  addReview: (itemId: string, review: Review) => void;
  removeReview: (itemId: string, reviewId: string) => void;
  
  addRechargeRequest: (req: RechargeRequest) => void;
  updateRechargeRequest: (id: string, status: '승인됨' | '거절됨') => void;
  
  addPost: (post: Post) => void;
  updatePost: (id: string, data: Partial<Post>) => void;
  removePost: (id: string) => void;
  likePost: (postId: string, userId: string) => void;
  addComment: (postId: string, comment: Comment) => void;
  removeComment: (postId: string, commentId: string) => void;
  viewPost: (postId: string, userId: string) => void;
  
  addAnnouncement: (announcement: Announcement) => void;
  removeAnnouncement: (id: string) => void;
  
  addBoard: (board: Board) => void;
  updateBoard: (id: string, data: Partial<Board>) => void;
  removeBoard: (id: string) => void;

  updateSettings: (settings: Partial<AppSettings>) => void;
}

const ADMIN_LICENSE = 'Mk2010047xys!!!!';

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],
      licenses: [],
      tickets: [],
      shopItems: [],
      rechargeRequests: [],
      posts: [],
      announcements: [],
      boards: [],
      settings: {
        siteName: 'REBORN',
        siteDescription: 'Reborn 웹사이트에 오신 것을 환영합니다',
        themeColor: 'purple',
        shopBanner: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop'
      },
      kvConnected: false,

      fetchState: async () => {
        try {
          const res = await fetch('/api/state');
          if (!res.ok) throw new Error('Failed to fetch state');
          const data = await res.json();
          if (!data || !data.users || !Array.isArray(data.users)) throw new Error('Invalid state data received');
          set((state) => {
            const freshCurrentUser = state.currentUser ? data.users.find((u: User) => u.id === state.currentUser!.id) || state.currentUser : null;
            return { ...data, currentUser: freshCurrentUser };
          });
        } catch (e) {
          console.error('Failed to fetch state', e);
        }
      },

      setCurrentUser: async (user) => {
        if (!user) {
          set({ currentUser: null });
          return;
        }
        // Optimistic update
        set({ currentUser: user });
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'SYNC_USER', payload: user }) });
        get().fetchState();
      },
      
      updateUser: async (id, data) => {
        // Optimistic update
        set(state => ({
          users: state.users.map(u => u.id === id ? { ...u, ...data } : u),
          currentUser: state.currentUser?.id === id ? { ...state.currentUser, ...data } : state.currentUser
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_USER', payload: { id, data } }) });
        get().fetchState();
      },

      addLicense: async (license) => {
        set(state => ({ licenses: [...state.licenses, license] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_LICENSE', payload: license }) });
        get().fetchState();
      },
      
      removeLicense: async (key) => {
        set(state => ({ licenses: state.licenses.filter(l => l.key !== key) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_LICENSE', payload: key }) });
        get().fetchState();
      },
      
      activateLicense: (key, userId) => {
        const state = get();
        const license = state.licenses.find(l => l.key === key);
        if (!license || license.usedBy) return false;

        const isSystemAdmin = key === ADMIN_LICENSE;
        const expiry = Date.now() + license.durationMs;

        // Optimistic update
        set((state) => ({
          licenses: state.licenses.map(l => l.key === key ? { ...l, usedBy: userId, usedAt: Date.now() } : l),
          users: state.users.map(u => u.id === userId ? { 
            ...u, 
            licenseKey: key, 
            licenseExpiry: expiry,
            role: isSystemAdmin ? 'admin' : u.role,
            rank: isSystemAdmin ? 'Reborn' : u.rank
          } : u),
          currentUser: state.currentUser?.id === userId ? {
            ...state.currentUser,
            licenseKey: key,
            licenseExpiry: expiry,
            role: isSystemAdmin ? 'admin' : state.currentUser.role,
            rank: isSystemAdmin ? 'Reborn' : state.currentUser.rank
          } : state.currentUser
        }));

        fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ACTIVATE_LICENSE', payload: { key, userId } }) })
          .then(() => get().fetchState());
        return true;
      },

      addTicket: async (ticket) => {
        set(state => ({ tickets: [...state.tickets, ticket] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_TICKET', payload: ticket }) });
        get().fetchState();
      },
      
      updateTicket: async (id, data) => {
        set(state => ({ tickets: state.tickets.map(t => t.id === id ? { ...t, ...data } : t) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_TICKET', payload: { id, data } }) });
        get().fetchState();
      },
      
      removeTicket: async (id) => {
        set(state => ({ tickets: state.tickets.filter(t => t.id !== id) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_TICKET', payload: id }) });
        get().fetchState();
      },
      
      addTicketMessage: async (id, message) => {
        set(state => ({
          tickets: state.tickets.map(t => t.id === id ? { ...t, messages: [...t.messages, message] } : t)
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_TICKET_MESSAGE', payload: { id, message } }) });
        get().fetchState();
      },

      addShopItem: async (item) => {
        set(state => ({ shopItems: [...state.shopItems, item] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_SHOP_ITEM', payload: item }) });
        get().fetchState();
      },
      
      updateShopItem: async (id, data) => {
        set(state => ({ shopItems: state.shopItems.map(i => i.id === id ? { ...i, ...data } : i) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_SHOP_ITEM', payload: { id, data } }) });
        get().fetchState();
      },
      
      removeShopItem: async (id) => {
        set(state => ({ shopItems: state.shopItems.filter(i => i.id !== id) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_SHOP_ITEM', payload: id }) });
        get().fetchState();
      },

      buyItem: (itemId, userId) => {
        const state = get();
        const item = state.shopItems.find(i => i.id === itemId);
        const user = state.users.find(u => u.id === userId) || (state.currentUser?.id === userId ? state.currentUser : null);
        
        if (!item || !user || user.points < item.price || item.stock === 0) return false;

        // Optimistic update logic is complex here due to purchase history, but we can do basic point/stock updates
        // Full update will happen on fetchState
        set((state) => ({
          shopItems: state.shopItems.map(i => i.id === itemId ? { ...i, stock: i.stock > 0 ? i.stock - 1 : i.stock } : i),
          users: state.users.map(u => u.id === userId ? { ...u, points: u.points - item.price } : u),
          currentUser: state.currentUser?.id === userId ? { ...state.currentUser, points: state.currentUser.points - item.price } : state.currentUser
        }));

        fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'BUY_ITEM', payload: { itemId, userId } }) })
          .then(() => get().fetchState());
        return true;
      },

      addReview: async (itemId, review) => {
        // Optimistic update for reviews
        set(state => ({
          shopItems: state.shopItems.map(i => i.id === itemId ? { ...i, reviews: [...(i.reviews || []), review] } : i)
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_REVIEW', payload: { itemId, review } }) });
        get().fetchState();
      },

      removeReview: async (itemId, reviewId) => {
        set(state => ({
          shopItems: state.shopItems.map(i => i.id === itemId ? { ...i, reviews: i.reviews?.filter(r => r.id !== reviewId) } : i)
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_REVIEW', payload: { itemId, reviewId } }) });
        get().fetchState();
      },

      addRechargeRequest: async (req) => {
        set(state => ({ rechargeRequests: [...state.rechargeRequests, req] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_RECHARGE_REQUEST', payload: req }) });
        get().fetchState();
      },
      
      updateRechargeRequest: async (id, status) => {
        set(state => ({
          rechargeRequests: state.rechargeRequests.map(r => r.id === id ? { ...r, status } : r)
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_RECHARGE_REQUEST', payload: { id, status } }) });
        get().fetchState();
      },
      
      addPost: async (post) => {
        set(state => ({ posts: [post, ...state.posts] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_POST', payload: post }) });
        get().fetchState();
      },
      
      updatePost: async (id, data) => {
        set(state => ({ posts: state.posts.map(p => p.id === id ? { ...p, ...data } : p) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_POST', payload: { id, data } }) });
        get().fetchState();
      },

      removePost: async (id) => {
        set(state => ({ posts: state.posts.filter(p => p.id !== id) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_POST', payload: id }) });
        get().fetchState();
      },

      likePost: async (postId, userId) => {
        set(state => {
          const post = state.posts.find(p => p.id === postId);
          if (!post) return state;
          const likes = post.likes.includes(userId) 
            ? post.likes.filter(id => id !== userId)
            : [...post.likes, userId];
          return {
            posts: state.posts.map(p => p.id === postId ? { ...p, likes } : p)
          };
        });
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'LIKE_POST', payload: { postId, userId } }) });
        get().fetchState();
      },

      viewPost: async (postId, userId) => {
        set(state => {
          const post = state.posts.find(p => p.id === postId);
          if (!post || post.views?.includes(userId)) return state;
          return {
            posts: state.posts.map(p => p.id === postId ? { ...p, views: [...(p.views || []), userId] } : p)
          };
        });
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'VIEW_POST', payload: { postId, userId } }) });
        get().fetchState();
      },

      addComment: async (postId, comment) => {
        set(state => ({
          posts: state.posts.map(p => p.id === postId ? { ...p, comments: [...(p.comments || []), comment] } : p)
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_COMMENT', payload: { postId, comment } }) });
        get().fetchState();
      },

      removeComment: async (postId, commentId) => {
        set(state => ({
          posts: state.posts.map(p => p.id === postId ? { ...p, comments: p.comments.filter(c => c.id !== commentId) } : p)
        }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_COMMENT', payload: { postId, commentId } }) });
        get().fetchState();
      },

      addAnnouncement: async (announcement) => {
        set(state => ({ announcements: [announcement, ...state.announcements] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_ANNOUNCEMENT', payload: announcement }) });
        get().fetchState();
      },
      
      removeAnnouncement: async (id) => {
        set(state => ({ announcements: state.announcements.filter(a => a.id !== id) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_ANNOUNCEMENT', payload: id }) });
        get().fetchState();
      },

      addBoard: async (board) => {
        set(state => ({ boards: [...state.boards, board] }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'ADD_BOARD', payload: board }) });
        get().fetchState();
      },
      
      updateBoard: async (id, data) => {
        set(state => ({ boards: state.boards.map(b => b.id === id ? { ...b, ...data } : b) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_BOARD', payload: { id, data } }) });
        get().fetchState();
      },
      
      removeBoard: async (id) => {
        set(state => ({ boards: state.boards.filter(b => b.id !== id) }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'REMOVE_BOARD', payload: id }) });
        get().fetchState();
      },

      updateSettings: async (settings) => {
        set(state => ({ settings: { ...state.settings, ...settings } }));
        await fetch('/api/state', { method: 'POST', body: JSON.stringify({ action: 'UPDATE_SETTINGS', payload: settings }) });
        get().fetchState();
      },

    }),
    {
      name: 'reborn-storage',
      partialize: (state) => ({ currentUser: state.currentUser }),
    }
  )
);
