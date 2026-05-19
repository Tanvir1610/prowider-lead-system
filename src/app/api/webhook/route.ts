import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { event_type, idempotency_key, provider_ids } = body;

    if (!event_type || !idempotency_key) {
      return NextResponse.json({ error: 'Missing event_type or idempotency_key' }, { status: 400 });
    }

    const supabase = createServerClient();

    // Check idempotency: if this key was already processed, return cached success
    const { data: existing } = await supabase
      .from('webhook_events')
      .select('id, processed_at')
      .eq('event_key', idempotency_key)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        success: true,
        idempotent: true,
        message: 'Event already processed',
        processed_at: existing.processed_at,
      });
    }

    // Process based on event type
    let result: any = {};

    if (event_type === 'quota_reset') {
      // Reset quota for specific providers or all
      const targetIds = provider_ids?.length > 0 ? provider_ids : [1,2,3,4,5,6,7,8];

      const { error: resetError } = await supabase
        .from('providers')
        .update({ leads_received: 0, monthly_quota: 10 })
        .in('id', targetIds);

      if (resetError) throw resetError;

      result = { reset_providers: targetIds, new_quota: 10 };
    } else {
      return NextResponse.json({ error: 'Unknown event_type' }, { status: 400 });
    }

    // Record event as processed (idempotency)
    const { error: logError } = await supabase
      .from('webhook_events')
      .insert({
        event_key: idempotency_key,
        event_type,
      });

    if (logError) throw logError;

    return NextResponse.json({
      success: true,
      idempotent: false,
      event_type,
      result,
    });

  } catch (err: any) {
    console.error('Webhook error:', err);
    return NextResponse.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
