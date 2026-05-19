import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customer_name, phone_number, city, service_id, description } = body;

    // Validate required fields
    if (!customer_name || !phone_number || !city || !service_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = createServerClient();

    // Check for duplicate: same phone + same service
    const { data: existing } = await supabase
      .from('leads')
      .select('id')
      .eq('phone_number', phone_number.trim())
      .eq('service_id', service_id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'A lead for this phone number and service already exists.' },
        { status: 409 }
      );
    }

    // Insert the lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        customer_name: customer_name.trim(),
        phone_number: phone_number.trim(),
        city: city.trim(),
        service_id: Number(service_id),
        description: description?.trim() || null,
      })
      .select()
      .single();

    if (leadError) {
      // Handle unique constraint violation at DB level
      if (leadError.code === '23505') {
        return NextResponse.json(
          { error: 'A lead for this phone number and service already exists.' },
          { status: 409 }
        );
      }
      console.error('Lead insert error:', leadError);
      return NextResponse.json({ error: leadError.message }, { status: 500 });
    }

    // Trigger assignment via PostgreSQL function (handles concurrency with advisory lock)
    const { data: assignmentResult, error: assignError } = await supabase
      .rpc('assign_lead_to_providers', {
        p_lead_id: lead.id,
        p_service_id: Number(service_id),
      });

    if (assignError) {
      console.error('Assignment error:', assignError);
      // Lead was created, try to clean up
      await supabase.from('leads').delete().eq('id', lead.id);
      return NextResponse.json({ error: 'Failed to assign providers' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      lead,
      assignment: assignmentResult,
    }, { status: 201 });

  } catch (err: any) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('leads')
    .select(`
      *,
      services(name),
      lead_assignments(provider_id, providers(name))
    `)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
