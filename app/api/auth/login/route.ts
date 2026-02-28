import { NextResponse } from 'next/server';
import { getState } from '@/lib/server-db';

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();
    const db = await getState();

    if (!username || !password) {
      return NextResponse.json({ error: '아이디와 비밀번호를 입력해주세요.' }, { status: 400 });
    }

    const user = db.users.find(u => u.username === username && u.password === password);
    
    if (!user) {
      return NextResponse.json({ error: '아이디 또는 비밀번호가 일치하지 않습니다.' }, { status: 401 });
    }

    if (user.isBanned) {
      return NextResponse.json({ error: '이 계정은 관리자에 의해 차단되었습니다.' }, { status: 403 });
    }

    const { password: _, ...safeUser } = user;
    return NextResponse.json(safeUser);
  } catch (e) {
    console.error('Login error:', e);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
