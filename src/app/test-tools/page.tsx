'use client';

import { useState } from 'react';

const WEBHOOK_SECRET = 'prowider_webhook_secret_2024';

function Section({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '14px',
      overflow: 'hidden',
      marginBottom: '20px',
    }}>
      <div style={{
        padding: '20px 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface-alt)',
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '17px', marginBottom: '4px' }}>{title}</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{desc}</p>
      </div>
      <div style={{ padding: '24px' }}>{children}</div>
    </div>
  );
}

function ResultBox({ data, error }: { data?: any; error?: string }) {
  if (!data && !error) return null;
  return (
    <div style={{
      marginTop: '16px',
      padding: '16px',
      background: error ? 'var(--danger-light)' : '#eafaf1',
      border: `1.5px solid ${error ? 'var(--danger)' : '#2ecc71'}`,
      borderRadius: '10px',
      animation: 'fadeIn 0.3s ease',
    }}>
      {error ? (
        <div style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '14px' }}>⚠️ {error}</div>
      ) : (
        <pre style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          color: 'var(--text-primary)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
          margin: 0,
        }}>{JSON.stringify(data, null, 2)}</pre>
      )}
    </div>
  );
}

export default function TestToolsPage() {
  const [resetLoading, setResetLoading] = useState(false);
  const [resetResult, setResetResult] = useState<any>(null);
  const [resetError, setResetError] = useState<string>('');

  const [webhookCallCount, setWebhookCallCount] = useState(3);
  const [webhookLoading, setWebhookLoading] = useState(false);
  const [webhookResults, setWebhookResults] = useState<any[]>([]);
  const [webhookError, setWebhookError] = useState<string>('');

  const [genCount, setGenCount] = useState(10);
  const [genLoading, setGenLoading] = useState(false);
  const [genResult, setGenResult] = useState<any>(null);
  const [genError, setGenError] = useState<string>('');

  // Reset quota via webhook
  const handleResetQuota = async () => {
    setResetLoading(true);
    setResetResult(null);
    setResetError('');
    const idempotencyKey = `quota_reset_${Date.now()}`;
    try {
      const res = await fetch('/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: 'quota_reset',
          idempotency_key: idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) setResetError(data.error);
      else setResetResult(data);
    } catch {
      setResetError('Network error');
    } finally {
      setResetLoading(false);
    }
  };

  // Call webhook multiple times with SAME key (idempotency test)
  const handleWebhookRepeat = async () => {
    setWebhookLoading(true);
    setWebhookResults([]);
    setWebhookError('');
    // Shared idempotency key — all calls should be deduplicated
    const sharedKey = `idempotency_test_${Math.floor(Date.now() / 1000)}`;

    try {
      const calls = Array.from({ length: webhookCallCount }, () =>
        fetch('/api/webhook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_type: 'quota_reset',
            idempotency_key: sharedKey,
          }),
        }).then(r => r.json())
      );

      const results = await Promise.all(calls);
      setWebhookResults(results);
    } catch {
      setWebhookError('Network error');
    } finally {
      setWebhookLoading(false);
    }
  };

  // Generate bulk leads concurrently
  const handleGenerateLeads = async () => {
    setGenLoading(true);
    setGenResult(null);
    setGenError('');
    try {
      const res = await fetch('/api/test/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: genCount }),
      });
      const data = await res.json();
      if (!res.ok) setGenError(data.error);
      else setGenResult(data);
    } catch {
      setGenError('Network error');
    } finally {
      setGenLoading(false);
    }
  };

  const btnStyle = (color = 'var(--accent)', disabled = false): React.CSSProperties => ({
    background: disabled ? 'var(--surface-alt)' : color,
    color: disabled ? 'var(--text-muted)' : '#fff',
    border: 'none',
    borderRadius: '10px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'var(--font-body)',
    transition: 'all 0.15s',
  });

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: '36px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: '#fff7e6',
          color: '#d68910',
          padding: '6px 14px',
          borderRadius: '100px',
          fontSize: '12px',
          fontWeight: 700,
          marginBottom: '16px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          ⚠️ Developer Testing Panel
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '32px',
          fontWeight: 800,
          letterSpacing: '-1px',
          marginBottom: '8px',
        }}>Test Tools</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
          Simulate payment webhooks, test idempotency, and stress test the concurrency of the lead distribution system.
        </p>
      </div>

      {/* 1: Reset Quota */}
      <Section
        title="Reset Provider Quota"
        desc="Simulates a successful payment gateway webhook that resets all providers' monthly quota to 10. This is the ONLY way to reset quota — not triggered from user UI."
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={handleResetQuota} disabled={resetLoading} style={btnStyle('#2ecc71', resetLoading)}>
            {resetLoading ? 'Processing...' : '💳 Trigger Quota Reset Webhook'}
          </button>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Resets all 8 providers to quota: 10, leads_received: 0
          </span>
        </div>
        <ResultBox data={resetResult} error={resetError} />
      </Section>

      {/* 2: Idempotency test */}
      <Section
        title="Webhook Idempotency Test"
        desc="Calls the quota reset webhook multiple times with the SAME idempotency key. Only the first call should actually process. All subsequent calls should return idempotent: true."
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Calls:</label>
            <select
              value={webhookCallCount}
              onChange={e => setWebhookCallCount(Number(e.target.value))}
              style={{
                padding: '8px 12px',
                border: '1.5px solid var(--border)',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'var(--font-body)',
                background: 'var(--surface-alt)',
              }}
            >
              {[2,3,5,10].map(n => <option key={n} value={n}>{n}x</option>)}
            </select>
          </div>
          <button onClick={handleWebhookRepeat} disabled={webhookLoading} style={btnStyle('#9b59b6', webhookLoading)}>
            {webhookLoading ? 'Testing...' : '🔁 Call Webhook Multiple Times'}
          </button>
        </div>

        {webhookResults.length > 0 && (
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Results ({webhookResults.length} calls, shared idempotency key):
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {webhookResults.map((r, i) => (
                <div key={i} style={{
                  padding: '12px 16px',
                  background: r.idempotent ? '#f5f0ff' : '#eafaf1',
                  border: `1.5px solid ${r.idempotent ? '#9b59b6' : '#2ecc71'}`,
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '13px',
                }}>
                  <span style={{ fontWeight: 600 }}>Call #{i + 1}</span>
                  <span style={{
                    background: r.idempotent ? '#e8d5ff' : '#d5f5e3',
                    color: r.idempotent ? '#7d3c98' : '#196f3d',
                    padding: '3px 10px',
                    borderRadius: '100px',
                    fontWeight: 700,
                    fontSize: '12px',
                  }}>
                    {r.idempotent ? 'DEDUPLICATED ✓' : 'PROCESSED ✓'}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '12px', padding: '12px 16px', background: 'var(--surface-alt)', borderRadius: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              ✅ {webhookResults.filter(r => r.idempotent).length} duplicate(s) safely rejected · {webhookResults.filter(r => !r.idempotent).length} actually processed
            </div>
          </div>
        )}
        {webhookError && <ResultBox error={webhookError} />}
      </Section>

      {/* 3: Concurrency stress test */}
      <Section
        title="Concurrent Lead Generation"
        desc="Fires multiple lead creation requests simultaneously to test concurrency handling and fair allocation under race conditions."
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Leads to generate:</label>
            <select
              value={genCount}
              onChange={e => setGenCount(Number(e.target.value))}
              style={{
                padding: '8px 12px',
                border: '1.5px solid var(--border)',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'var(--font-body)',
                background: 'var(--surface-alt)',
              }}
            >
              {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n} leads</option>)}
            </select>
          </div>
          <button onClick={handleGenerateLeads} disabled={genLoading} style={btnStyle('var(--danger)', genLoading)}>
            {genLoading ? `Generating ${genCount} leads...` : `⚡ Generate ${genCount} Concurrent Leads`}
          </button>
        </div>

        {genResult && (
          <div style={{ marginTop: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Results:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px' }}>
              {genResult.summary?.map((s: any) => (
                <div key={s.lead} style={{
                  padding: '10px 14px',
                  background: s.status === 201 ? '#eafaf1' : 'var(--danger-light)',
                  border: `1.5px solid ${s.status === 201 ? '#2ecc71' : 'var(--danger)'}`,
                  borderRadius: '8px',
                  fontSize: '13px',
                }}>
                  <div style={{ fontWeight: 700, marginBottom: '2px' }}>Lead #{s.lead}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {s.status === 201 ? `✅ ${s.assigned}/3 assigned` : `❌ Status ${s.status}`}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '12px', padding: '12px 16px', background: 'var(--surface-alt)', borderRadius: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              ✅ {genResult.summary?.filter((s: any) => s.status === 201).length} successful · ❌ {genResult.summary?.filter((s: any) => s.status !== 201).length} failed/skipped
            </div>
          </div>
        )}
        {genError && <ResultBox error={genError} />}
      </Section>

      {/* Info box */}
      <div style={{
        padding: '20px 24px',
        background: 'var(--accent-light)',
        border: '1.5px solid var(--accent)',
        borderRadius: '12px',
        fontSize: '14px',
        lineHeight: 1.7,
        color: 'var(--text-secondary)',
      }}>
        <strong style={{ color: 'var(--accent)', display: 'block', marginBottom: '8px' }}>How it works</strong>
        <ul style={{ paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <li>Quota resets only via webhook — never from the user-facing form</li>
          <li>Idempotency keys prevent webhook effects from being applied twice</li>
          <li>Concurrent leads use PostgreSQL advisory locks to prevent race conditions</li>
          <li>Round-robin index is stored in DB and persists after server restart</li>
        </ul>
      </div>
    </div>
  );
}
