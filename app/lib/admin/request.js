import 'server-only';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, readSession } from './auth';

/** The signed-in editor's name (middleware has already refused everyone else). */
export async function currentUser() {
  const store = await cookies();
  return readSession(store.get(SESSION_COOKIE)?.value);
}
