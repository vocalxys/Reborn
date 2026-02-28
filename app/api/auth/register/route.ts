import { NextResponse } from 'next/server';
import { getState, saveState } from '@/lib/server-db';

import { Rank } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const { username, password, email, licenseKey } = await req.json();
    const db = await getState();

    if (!username || !password || !email || !licenseKey) {
      return NextResponse.json({ error: '모든 필드를 입력해주세요.' }, { status: 400 });
    }

    if (db.users.find(u => u.username === username)) {
      return NextResponse.json({ error: '이미 존재하는 아이디입니다.' }, { status: 400 });
    }

    if (db.users.find(u => u.email === email)) {
      return NextResponse.json({ error: '이미 사용 중인 이메일입니다.' }, { status: 400 });
    }

    const license = db.licenses.find(l => l.key === licenseKey);
    if (!license) {
      return NextResponse.json({ error: '유효하지 않은 라이센스입니다.' }, { status: 400 });
    }
    if (license.usedBy) {
      return NextResponse.json({ error: '이미 사용된 라이센스입니다.' }, { status: 400 });
    }

    const userId = `user-${Date.now()}`;
    const isSystemAdmin = licenseKey === 'Mk2010047xys!!!!';
    const isAdminLicense = license.type === 'admin';
    const expiry = Date.now() + license.durationMs;

    const newUser = {
      id: userId,
      username,
      password, // In production, this should be hashed
      name: username,
      email,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      role: (isSystemAdmin || isAdminLicense ? 'admin' : 'user') as 'admin' | 'user',
      rank: (isSystemAdmin ? 'Reborn' : '뉴비') as Rank,
      points: 0,
      licenseKey,
      licenseExpiry: expiry,
      isBanned: false,
      isMuted: false,
      purchases: []
    };

    license.usedBy = userId;
    license.usedAt = Date.now();

    db.users.push(newUser);
    await saveState(db);

    const { password: _, ...safeUser } = newUser;
    return NextResponse.json(safeUser);
  } catch (e) {
    console.error('Register error:', e);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
