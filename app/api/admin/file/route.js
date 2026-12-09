import { NextResponse } from 'next/server';
import { readFile } from '@/app/lib/admin/store';

export const dynamic = 'force-dynamic';

const TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

// Serves a freshly uploaded file to the admin before the site has redeployed.
export async function GET(request) {
  const p = new URL(request.url).searchParams.get('path') || '';
  if (!/^\/uploads\/[A-Za-z0-9._\/-]+$/.test(p) || p.includes('..') || p.includes('//')) {
    return NextResponse.json({ error: 'Bad path.' }, { status: 400 });
  }
  try {
    const file = await readFile(`public${p}`);
    if (!file) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    const ext = p.slice(p.lastIndexOf('.') + 1).toLowerCase();
    return new NextResponse(file.content, {
      headers: {
        'Content-Type': TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'private, max-age=300',
        'X-Content-Type-Options': 'nosniff',
        ...(TYPES[ext]?.startsWith('image/') || ext === 'pdf' ? {} : { 'Content-Disposition': 'attachment' }),
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
