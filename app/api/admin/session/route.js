import { NextResponse } from 'next/server';
import { currentUser } from '@/app/lib/admin/request';
import { backend, backendProblem, recentChanges } from '@/app/lib/admin/store';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = await currentUser();
  const b = backend();
  const withChanges = new URL(request.url).searchParams.has('changes');
  let changes = [];
  if (withChanges) {
    try { changes = await recentChanges(12); } catch { changes = []; }
  }
  return NextResponse.json({
    user,
    backend: { kind: b.kind, branch: b.branch, repo: b.repo },
    problem: backendProblem(),
    changes,
  });
}
