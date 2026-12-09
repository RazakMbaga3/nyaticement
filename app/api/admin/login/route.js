import { NextResponse } from 'next/server';
import { checkLogin, configProblem, createSession, SESSION_COOKIE, sessionCookieOptions } from '@/app/lib/admin/auth';

export const dynamic = 'force-dynamic';

// Best-effort brake on password guessing (per server instance).
const failures = new Map();
const LIMIT = 8;
const WINDOW_MS = 15 * 60 * 1000;

export async function POST(request) {
  const problem = configProblem();
  if (problem) return NextResponse.json({ error: `The admin is not set up yet. ${problem}` }, { status: 503 });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  const record = failures.get(ip);
  if (record && now - record.first < WINDOW_MS && record.count >= LIMIT) {
    return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  }

  let body = {};
  try { body = await request.json(); } catch {}
  const user = checkLogin(body.name, body.password);
  if (!user) {
    const r = record && now - record.first < WINDOW_MS ? record : { first: now, count: 0 };
    r.count += 1;
    failures.set(ip, r);
    await new Promise((resolve) => setTimeout(resolve, 700));
    return NextResponse.json({ error: 'That name and password do not match.' }, { status: 401 });
  }

  failures.delete(ip);
  const res = NextResponse.json({ ok: true, name: user.name });
  res.cookies.set(SESSION_COOKIE, await createSession(user.name), sessionCookieOptions());
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(), maxAge: 0 });
  return res;
}

// Lets the sign-in page say whether one password or name + password is needed.
export async function GET() {
  const { getUsers } = await import('@/app/lib/admin/auth');
  return NextResponse.json({ needsName: getUsers().length > 1, problem: configProblem() });
}
