'use client';

import { useState } from 'react';

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  background: 'var(--surface-alt)',
  border: '1.5px solid var(--border)',
  borderRadius: '10px',
  fontSize: '15px',
  color: 'var(--text-primary)',
  outline: 'none',
  transition: 'border-color 0.15s',
  fontFamily: 'var(--font-body)',
} as React.CSSProperties;

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '6px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.4px',
};

export default function RequestServicePage() {
  const [form, setForm] = useState({
    customer_name: '',
    phone_number: '',
    city: '',
    service_id: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          service_id: Number(form.service_id),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
      } else {
        setResult(data);
        setForm({ customer_name: '', phone_number: '', city: '', service_id: '', description: '' });
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '48px 24px' }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '36px',
          fontWeight: 800,
          letterSpacing: '-1px',
          marginBottom: '8px',
        }}>Request a Service</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
          Fill out the form below and we'll match you with the right providers.
        </p>
      </div>

      {result && (
        <div style={{
          background: '#eafaf1',
          border: '1.5px solid #2ecc71',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '28px',
          animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{ fontWeight: 700, color: '#27ae60', fontSize: '15px', marginBottom: '12px' }}>
            ✅ Lead submitted successfully!
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            <span style={{ fontWeight: 600 }}>Lead ID:</span>{' '}
            <code style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', background: 'rgba(0,0,0,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
              {result.lead?.id}
            </code>
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            <span style={{ fontWeight: 600 }}>Assigned providers:</span>{' '}
            {result.assignment?.assigned_providers?.map((p: number) => `Provider ${p}`).join(', ')}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: 600 }}>Total assigned:</span> {result.assignment?.total_assigned} / 3 providers
          </div>
        </div>
      )}

      {error && (
        <div style={{
          background: 'var(--danger-light)',
          border: '1.5px solid var(--danger)',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '28px',
          fontSize: '14px',
          color: 'var(--danger)',
          fontWeight: 500,
        }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Full Name *</label>
            <input
              name="customer_name"
              value={form.customer_name}
              onChange={handleChange}
              required
              placeholder="John Doe"
              style={inputStyle}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
          </div>
          <div>
            <label style={labelStyle}>Phone Number *</label>
            <input
              name="phone_number"
              value={form.phone_number}
              onChange={handleChange}
              required
              placeholder="9999999999"
              style={inputStyle}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>City *</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              required
              placeholder="Mumbai"
              style={inputStyle}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
          </div>
          <div>
            <label style={labelStyle}>Service Type *</label>
            <select
              name="service_id"
              value={form.service_id}
              onChange={handleChange}
              required
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            >
              <option value="">Select a service...</option>
              <option value="1">Service 1</option>
              <option value="2">Service 2</option>
              <option value="3">Service 3</option>
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your service requirements..."
            rows={4}
            style={{ ...inputStyle, resize: 'vertical' as const }}
            onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--border)')}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            background: loading ? 'var(--surface-alt)' : 'var(--accent)',
            color: loading ? 'var(--text-muted)' : '#fff',
            border: 'none',
            borderRadius: '10px',
            padding: '14px 24px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
            fontFamily: 'var(--font-body)',
          }}
        >
          {loading ? 'Submitting...' : 'Submit Service Request →'}
        </button>
      </form>

      <div style={{
        marginTop: '24px',
        padding: '16px 20px',
        background: 'var(--surface-alt)',
        borderRadius: '10px',
        fontSize: '13px',
        color: 'var(--text-muted)',
        lineHeight: 1.6,
      }}>
        <strong style={{ color: 'var(--text-secondary)' }}>Note:</strong> The same phone number cannot submit the same service type twice. Each lead is automatically assigned to exactly 3 providers.
      </div>
    </div>
  );
}
