import { NextRequest, NextResponse } from 'next/server';
import { fetchGDELTEvents } from '@/lib/apis/gdelt';
import { setCached } from '@/lib/cache';
import { CACHE_TTL, GDELT_CACHE_KEY } from '@/lib/constants';

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  const expected = `Bearer ${process.env.CRON_SECRET}`;
  if (!process.env.CRON_SECRET || authHeader !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const events = await fetchGDELTEvents();
    await setCached(GDELT_CACHE_KEY, events, CACHE_TTL.GDELT_EVENTS);
    return NextResponse.json({ success: true, count: events.length });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to refresh', detail: String(err) },
      { status: 500 }
    );
  }
}
