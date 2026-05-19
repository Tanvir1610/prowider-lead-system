import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// Generate N leads concurrently for stress testing
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { count = 10 } = body;

    const services = [1, 2, 3];
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad'];
    
    const leadPromises = Array.from({ length: count }, async (_, i) => {
      const serviceId = services[i % services.length];
      const phone = `TEST${Date.now()}${i}`.slice(0, 15);
      
      const res = await fetch(`${req.nextUrl.origin}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: `Test Customer ${i + 1}`,
          phone_number: phone,
          city: cities[i % cities.length],
          service_id: serviceId,
          description: `Bulk test lead #${i + 1}`,
        }),
      });
      
      const data = await res.json();
      return { index: i + 1, status: res.status, data };
    });

    // Fire all concurrently
    const results = await Promise.allSettled(leadPromises);
    
    const summary = results.map((r, i) => ({
      lead: i + 1,
      status: r.status === 'fulfilled' ? r.value.status : 'error',
      assigned: r.status === 'fulfilled' ? r.value.data?.assignment?.total_assigned : 0,
    }));

    return NextResponse.json({ success: true, summary });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
