import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function GET() {
  const supabase = createServerClient();

  const { data: providers, error } = await supabase
    .from('providers')
    .select(`
      *,
      lead_assignments(
        id,
        assigned_at,
        leads(
          id,
          customer_name,
          phone_number,
          city,
          description,
          created_at,
          services(name)
        )
      )
    `)
    .order('id');

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(providers);
}
