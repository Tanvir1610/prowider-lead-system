'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

type Lead = {
  id: string;
  customer_name: string;
  phone_number: string;
  city: string;
  description: string | null;
  created_at: string;
  services: { name: string };
};

type Assignment = {
  id: string;
  assigned_at: string;
  leads: Lead;
};

type Provider = {
  id: number;
  name: string;
  monthly_quota: number;
  leads_received: number;
  lead_assignments: Assignment[];
};

function QuotaBar({ received, quota }: { received: number; quota: number }) {
  const pct = Math.min((received / quota) * 100, 100);
  const color = pct >= 90 ? '#e74c3c' : pct >= 70 ? '#f39c12' : '#2ecc71';
  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{
        width: '100%',
        height: '6px',
        background: 'var(--border)',
        borderRadius: '3px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          borderRadius: '3px',
          transition: 'width 0.5s ease',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
        <span>{received} used</span>
        <span>{quota - received} remaining</span>
      </div>
    </div>
  );
}

function ProviderCard({ provider, isNew }: { provider: Provider; isNew: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const remaining = provider.monthly_quota - provider.leads_received;

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1.5px solid ${isNew ? 'var(--accent)' : 'var(--border)'}`,
      borderRadius: '14px',
      overflow: 'hidden',
      transition: 'border-color 0.3s',
      animation: isNew ? 'fadeIn 0.4s ease' : 'none',
    }}>
      <div style={{
        padding: '20px 24px',
        cursor: 'pointer',
      }} onClick={() => setExpanded(!expanded)}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '16px',
              }}>{provider.name}</h3>
              {isNew && (
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  background: 'var(--accent-light)',
                  color: 'var(--accent)',
                  padding: '2px 8px',
                  borderRadius: '100px',
                }}>UPDATED</span>
              )}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {provider.lead_assignments?.length || 0} lead{provider.lead_assignments?.length !== 1 ? 's' : ''} assigned
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{
              fontSize: '24px',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
              color: remaining === 0 ? 'var(--danger)' : 'var(--text-primary)',
            }}>{remaining}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>remaining</div>
          </div>
        </div>
        <QuotaBar received={provider.leads_received} quota={provider.monthly_quota} />
      </div>

      {expanded && provider.lead_assignments?.length > 0 && (
        <div style={{
          borderTop: '1px solid var(--border)',
          padding: '16px 24px',
          background: 'var(--surface-alt)',
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
            Assigned Leads
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
            {[...provider.lead_assignments].sort((a, b) => new Date(b.assigned_at).getTime() - new Date(a.assigned_at).getTime()).map((assignment) => (
              <div key={assignment.id} style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '12px 14px',
                fontSize: '13px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600 }}>{assignment.leads?.customer_name}</span>
                  <span style={{
                    fontSize: '11px',
                    background: 'var(--accent-light)',
                    color: 'var(--accent)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontWeight: 600,
                  }}>{assignment.leads?.services?.name}</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                  📍 {assignment.leads?.city} · 📞 {assignment.leads?.phone_number}
                </div>
                {assignment.leads?.description && (
                  <div style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '12px' }}>
                    {assignment.leads.description}
                  </div>
                )}
                <div style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '6px' }}>
                  {new Date(assignment.assigned_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {expanded && (!provider.lead_assignments || provider.lead_assignments.length === 0) && (
        <div style={{
          borderTop: '1px solid var(--border)',
          padding: '24px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '14px',
          background: 'var(--surface-alt)',
        }}>
          No leads assigned yet
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [newProviderIds, setNewProviderIds] = useState<Set<number>>(new Set());
  const [totalLeads, setTotalLeads] = useState(0);

  const fetchProviders = useCallback(async () => {
    const res = await fetch('/api/providers');
    const data = await res.json();
    if (Array.isArray(data)) {
      setProviders(data);
      setTotalLeads(data.reduce((sum: number, p: Provider) => sum + (p.lead_assignments?.length || 0), 0));
      setLastUpdate(new Date());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProviders();

    // Real-time subscription using Supabase
    const channel = supabase
      .channel('dashboard-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'lead_assignments' }, async (payload) => {
        const providerId = payload.new?.provider_id;
        if (providerId) {
          setNewProviderIds(prev => new Set(Array.from(prev).concat(providerId)));
          setTimeout(() => {
            setNewProviderIds(prev => {
              const next = new Set(prev);
              next.delete(providerId);
              return next;
            });
          }, 5000);
        }
        await fetchProviders();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'providers' }, async () => {
        await fetchProviders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProviders]);

  const totalReceived = providers.reduce((sum, p) => sum + p.leads_received, 0);
  const avgLoad = providers.length ? (totalReceived / providers.length).toFixed(1) : '0';

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '32px',
            fontWeight: 800,
            letterSpacing: '-1px',
            marginBottom: '4px',
          }}>Provider Dashboard</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '14px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#2ecc71', display: 'inline-block' }} className="live-dot" />
            Live · Auto-updates via Supabase Realtime
            {lastUpdate && <span style={{ marginLeft: '8px' }}>· Last: {lastUpdate.toLocaleTimeString()}</span>}
          </div>
        </div>
        <button onClick={fetchProviders} style={{
          background: 'var(--surface)',
          border: '1.5px solid var(--border)',
          borderRadius: '10px',
          padding: '10px 18px',
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer',
          color: 'var(--text-secondary)',
          fontFamily: 'var(--font-body)',
        }}>
          ↻ Refresh
        </button>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        {[
          { label: 'Total Providers', value: providers.length, color: 'var(--accent)' },
          { label: 'Total Leads', value: totalLeads, color: '#2ecc71' },
          { label: 'Total Assigned', value: totalReceived, color: '#f39c12' },
          { label: 'Avg Load', value: avgLoad, color: '#9b59b6' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px 24px',
          }}>
            <div style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'var(--font-display)', color, marginBottom: '4px' }}>{value}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading providers...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
          {providers.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              isNew={newProviderIds.has(provider.id)}
            />
          ))}
        </div>
      )}

      <div style={{
        marginTop: '24px',
        padding: '14px 20px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        fontSize: '13px',
        color: 'var(--text-muted)',
      }}>
        💡 Click on any provider card to expand and see their assigned leads. The dashboard updates automatically when new leads are assigned.
      </div>
    </div>
  );
}
