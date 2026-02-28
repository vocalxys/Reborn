import { Rank, User, License, Ticket, ShopItem, RechargeRequest, Post, Announcement, Board, AppSettings } from './store';
import { kv } from '@vercel/kv';
import Redis from 'ioredis';
import fs from 'fs';
import path from 'path';

export interface DbState {
  users: User[];
  licenses: License[];
  tickets: Ticket[];
  shopItems: ShopItem[];
  rechargeRequests: RechargeRequest[];
  posts: Post[];
  announcements: Announcement[];
  boards: Board[];
  settings: AppSettings;
}

export const ADMIN_LICENSE = 'Mk2010047xys!!!!';
const DATA_FILE_PATH = path.join(process.cwd(), 'data.json');

export const initialState: DbState = {
  users: [],
  licenses: [{
    key: ADMIN_LICENSE,
    durationMs: 1000 * 60 * 60 * 24 * 365 * 100, // 100 years
    createdBy: 'system',
    createdAt: Date.now(),
    usedBy: null,
    usedAt: null,
    type: 'admin'
  }],
  tickets: [],
  shopItems: [],
  rechargeRequests: [],
  posts: [],
  announcements: [
    {
      id: 'ann-1',
      title: 'Reborn 패널 오픈!',
      content: '새로운 디자인과 기능으로 무장한 Reborn 패널이 오픈되었습니다.',
      createdAt: Date.now()
    }
  ],
  boards: [
    {
      id: 'board-free',
      name: '자유게시판',
      description: '자유롭게 이야기를 나누는 공간입니다.',
      minRank: '뉴비' as Rank
    }
  ],
  settings: {
    siteName: 'REBORN',
    siteDescription: 'Reborn 웹사이트에 오신 것을 환영합니다',
    themeColor: 'purple',
    shopBanner: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop'
  }
};

// Vercel KV가 설정되어 있는지 확인 (환경 변수)
const useKV = process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN;
const useRedisUrl = process.env.REDIS_URL;

// Global cache to survive HMR
const globalForDb = globalThis as unknown as { 
  memoryDb: DbState | null;
  dbMutex: Mutex | undefined;
  isLoaded: boolean;
  redisClient: Redis | undefined;
};

if (useRedisUrl && !globalForDb.redisClient) {
  try {
    globalForDb.redisClient = new Redis(process.env.REDIS_URL!);
  } catch (e) {
    console.error('Redis initialization error:', e);
  }
}

class Mutex {
  private mutex = Promise.resolve();

  lock(): Promise<() => void> {
    let unlock: () => void = () => {};
    
    const willLock = new Promise<void>((resolve) => {
      unlock = resolve;
    });

    const willUnlock = this.mutex.then(() => unlock);
    
    this.mutex = this.mutex.then(() => willLock);

    return willUnlock;
  }
}

export const dbMutex = globalForDb.dbMutex || new Mutex();
if (process.env.NODE_ENV !== 'production') globalForDb.dbMutex = dbMutex;

export async function getState(): Promise<DbState> {
  if (globalForDb.memoryDb && globalForDb.isLoaded) return globalForDb.memoryDb;

  const unlock = await dbMutex.lock();
  try {
    // Double check after locking
    if (globalForDb.memoryDb && globalForDb.isLoaded) return globalForDb.memoryDb;

    let currentState = JSON.parse(JSON.stringify(initialState));
    let loaded = false;

    if (useKV) {
      try {
        const state = await kv.get<DbState>('reborn_app_state');
        if (state && typeof state === 'object') {
          currentState = state;
          loaded = true;
        }
      } catch (e) {
        console.error('KV Get Error:', e);
      }
    } else if (useRedisUrl && globalForDb.redisClient) {
      try {
        const stateStr = await globalForDb.redisClient.get('reborn_app_state');
        if (stateStr) {
          const state = JSON.parse(stateStr);
          if (state && typeof state === 'object') {
            currentState = state;
            loaded = true;
          }
        }
      } catch (e) {
        console.error('Redis Get Error:', e);
      }
    }
    
    if (!loaded) {
      // Fallback to file system
      try {
        if (fs.existsSync(DATA_FILE_PATH)) {
          const fileData = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
          if (fileData && fileData.trim()) {
            try {
              const parsed = JSON.parse(fileData);
              if (parsed && typeof parsed === 'object') {
                currentState = parsed;
                loaded = true;
              }
            } catch (parseError) {
              console.error('JSON Parse Error:', parseError);
            }
          }
        }
      } catch (e) {
        console.error('File Read Error:', e);
      }
    }

    if (!loaded) {
      console.log('State not loaded from KV or File, using initialState');
    } else {
      console.log('State successfully loaded');
    }

    // Ensure settings exist
    if (!currentState.settings) {
      currentState.settings = JSON.parse(JSON.stringify(initialState.settings));
    }

    // Ensure admin license exists
    if (!currentState.licenses || !Array.isArray(currentState.licenses)) {
      currentState.licenses = JSON.parse(JSON.stringify(initialState.licenses));
    }
    
    if (!currentState.licenses.find((l: any) => l.key === ADMIN_LICENSE)) {
      currentState.licenses.push(JSON.parse(JSON.stringify(initialState.licenses[0])));
    }

    // Ensure other arrays exist
    const arrays: (keyof DbState)[] = ['users', 'tickets', 'shopItems', 'rechargeRequests', 'posts', 'announcements', 'boards'];
    arrays.forEach(key => {
      if (!currentState[key] || !Array.isArray(currentState[key])) {
        currentState[key] = [];
      }
    });

    globalForDb.memoryDb = currentState;
    globalForDb.isLoaded = true;

    // If it was the first time loading (no file/kv), save it now to initialize
    if (!loaded) {
      await saveState(currentState);
    }

    return currentState;
  } finally {
    unlock();
  }
}

export async function saveState(newState: DbState): Promise<void> {
  if (!newState) return;
  
  globalForDb.memoryDb = newState;
  globalForDb.isLoaded = true;
  
  if (useKV) {
    try {
      await kv.set('reborn_app_state', newState);
    } catch (e) {
      console.error('KV Set Error:', e);
    }
  } else if (useRedisUrl && globalForDb.redisClient) {
    try {
      await globalForDb.redisClient.set('reborn_app_state', JSON.stringify(newState));
    } catch (e) {
      console.error('Redis Set Error:', e);
    }
  }
  
  // Always save to file as backup/primary if KV fails or not used
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    // Write to temp file first then rename to prevent corruption
    const tempPath = `${DATA_FILE_PATH}.tmp`;
    const data = JSON.stringify(newState, null, 2);
    
    fs.writeFileSync(tempPath, data);
    fs.renameSync(tempPath, DATA_FILE_PATH);
  } catch (e) {
    console.error('File Write Error:', e);
  }
}
