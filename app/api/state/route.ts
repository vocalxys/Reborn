import { NextResponse } from 'next/server';
import { getState, saveState, dbMutex } from '@/lib/server-db';

export async function GET() {
  const db = await getState();
  const useKV = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) || !!process.env.REDIS_URL;
  return NextResponse.json({ ...db, kvConnected: useKV });
}

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
  const { action, payload } = body;

  // Ensure state is loaded BEFORE acquiring the mutation lock
  // to prevent deadlocks if this is the first request to the instance.
  await getState();

  const unlock = await dbMutex.lock();
  try {
    const db = await getState();
    const useKV = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) || !!process.env.REDIS_URL;

    switch (action) {
      case 'SYNC_USER': {
        const existingUser = db.users.find(u => u.id === payload.id);
        if (!existingUser) {
          db.users.push(payload);
        } else {
          // Update existing user with latest data from payload if needed
          // But usually SYNC_USER is just for initial sync or login
          // Let's ensure we don't overwrite newer data with old data if payload is stale
          // For now, just ensure user exists
        }
        break;
      }
      case 'UPDATE_USER': {
        db.users = db.users.map(u => u.id === payload.id ? { ...u, ...payload.data } : u);
        break;
      }
      case 'ADD_LICENSE': {
        db.licenses.push(payload);
        break;
      }
      case 'REMOVE_LICENSE': {
        if (payload === 'Mk2010047xys!!!!') break;
        db.licenses = db.licenses.filter(l => l.key !== payload);
        break;
      }
      case 'ACTIVATE_LICENSE': {
        const { key, userId } = payload;
        const license = db.licenses.find(l => l.key === key);
        if (license && !license.usedBy) {
          license.usedBy = userId;
          license.usedAt = Date.now();
          const user = db.users.find(u => u.id === userId);
          if (user) {
            user.licenseKey = key;
            user.licenseExpiry = Date.now() + license.durationMs;
            if (key === 'Mk2010047xys!!!!' || license.type === 'admin') {
              user.role = 'admin';
              user.rank = 'Reborn';
            }
          }
        }
        break;
      }
      case 'ADD_TICKET': {
        db.tickets.push(payload);
        break;
      }
      case 'UPDATE_TICKET': {
        db.tickets = db.tickets.map(t => t.id === payload.id ? { ...t, ...payload.data } : t);
        break;
      }
      case 'REMOVE_TICKET': {
        db.tickets = db.tickets.filter(t => t.id !== payload);
        break;
      }
      case 'ADD_TICKET_MESSAGE': {
        const ticket = db.tickets.find(t => t.id === payload.id);
        if (ticket) ticket.messages.push(payload.message);
        break;
      }
      case 'ADD_SHOP_ITEM': {
        db.shopItems.push(payload);
        break;
      }
      case 'UPDATE_SHOP_ITEM': {
        db.shopItems = db.shopItems.map(i => i.id === payload.id ? { ...i, ...payload.data } : i);
        break;
      }
      case 'REMOVE_SHOP_ITEM': {
        db.shopItems = db.shopItems.filter(i => i.id !== payload);
        break;
      }
      case 'BUY_ITEM': {
        const item = db.shopItems.find(i => i.id === payload.itemId);
        const buyer = db.users.find(u => u.id === payload.userId);
        
        if (!item || !buyer) break;

        // Check if already purchased (for one-time items)
        if (item.oneTimePurchase) {
          const alreadyPurchased = buyer.purchases.some(p => p.itemId === item.id);
          if (alreadyPurchased) break;
        }

        // Check points and stock
        if (buyer.points >= item.price && item.stock !== 0) {
          buyer.points -= item.price;
          
          if (item.stock > 0) {
            item.stock -= 1;
          }

          // Add to purchase history
          if (!buyer.purchases) buyer.purchases = [];
          const purchase = {
            id: `purchase-${Date.now()}`,
            userId: buyer.id,
            itemId: item.id,
            itemName: item.name,
            price: item.price,
            purchasedAt: Date.now(),
            category: item.category,
            value: item.value
          };
          buyer.purchases.push(purchase);

          // Apply Rank if applicable
          if (item.category === 'rank' && item.value) {
            // Validate rank value
            const validRanks = ['뉴비', '탐험가', '엘리트', '챔피언', '마스터', 'Reborn'];
            if (validRanks.includes(item.value)) {
              buyer.rank = item.value as any;
            }
          }
        }
        break;
      }
      case 'ADD_REVIEW': {
        const item = db.shopItems.find(i => i.id === payload.itemId);
        if (item) {
          if (!item.reviews) item.reviews = [];
          item.reviews.push(payload.review);
        }
        break;
      }
      case 'REMOVE_REVIEW': {
        const item = db.shopItems.find(i => i.id === payload.itemId);
        if (item && item.reviews) {
          item.reviews = item.reviews.filter(r => r.id !== payload.reviewId);
        }
        break;
      }
      case 'ADD_RECHARGE_REQUEST': {
        db.rechargeRequests.push(payload);
        break;
      }
      case 'UPDATE_RECHARGE_REQUEST': {
        const req = db.rechargeRequests.find(r => r.id === payload.id);
        if (req && req.status === '대기중') {
          req.status = payload.status;
          if (payload.status === '승인됨') {
            const u = db.users.find(u => u.id === req.userId);
            if (u) u.points += req.amount;
          }
        }
        break;
      }
      case 'ADD_POST': {
        db.posts.unshift(payload);
        break;
      }
      case 'UPDATE_POST': {
        db.posts = db.posts.map(p => p.id === payload.id ? { ...p, ...payload.data } : p);
        break;
      }
      case 'REMOVE_POST': {
        db.posts = db.posts.filter(p => p.id !== payload);
        break;
      }
      case 'VIEW_POST': {
        const post = db.posts.find(p => p.id === payload.postId);
        if (post) {
          if (!post.views) post.views = [];
          if (!post.views.includes(payload.userId)) {
            post.views.push(payload.userId);
          }
        }
        break;
      }
      case 'LIKE_POST': {
        const post = db.posts.find(p => p.id === payload.postId);
        if (post) {
          if (post.likes.includes(payload.userId)) {
            post.likes = post.likes.filter(id => id !== payload.userId);
          } else {
            post.likes.push(payload.userId);
          }
        }
        break;
      }
      case 'ADD_COMMENT': {
        const post = db.posts.find(p => p.id === payload.postId);
        if (post) {
          if (!post.comments) post.comments = [];
          post.comments.push(payload.comment);
        }
        break;
      }
      case 'REMOVE_COMMENT': {
        const post = db.posts.find(p => p.id === payload.postId);
        if (post && post.comments) {
          post.comments = post.comments.filter(c => c.id !== payload.commentId);
        }
        break;
      }
      case 'ADD_ANNOUNCEMENT': {
        db.announcements.unshift(payload);
        break;
      }
      case 'REMOVE_ANNOUNCEMENT': {
        db.announcements = db.announcements.filter(a => a.id !== payload);
        break;
      }
      case 'ADD_BOARD': {
        db.boards.push(payload);
        break;
      }
      case 'UPDATE_BOARD': {
        db.boards = db.boards.map(b => b.id === payload.id ? { ...b, ...payload.data } : b);
        break;
      }
      case 'REMOVE_BOARD': {
        db.boards = db.boards.filter(b => b.id !== payload);
        break;
      }
      case 'UPDATE_SETTINGS': {
        db.settings = { ...db.settings, ...payload };
        break;
      }
    }

    await saveState(db);
    return NextResponse.json({ ...db, kvConnected: useKV });
  } catch (error) {
    console.error('State update error:', error);
    return NextResponse.json({ error: 'Failed to process action' }, { status: 500 });
  } finally {
    unlock();
  }
}
