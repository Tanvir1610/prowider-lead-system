import Link from 'next/link';

export default function Home() {
  return (
    <div style={{
      maxWidth: '900px',
      margin: '0 auto',
      padding: '80px 32px',
    }}>
      <div style={{ marginBottom: '64px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--accent-light)',
          color: 'var(--accent)',
          padding: '6px 14px',
          borderRadius: '100px',
          fontSize: '13px',
          fontWeight: 600,
          marginBottom: '24px',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
          Mini Lead Distribution System
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '56px',
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-2px',
          marginBottom: '20px',
          color: 'var(--text-primary)',
        }}>
          Smart leads.<br />
          <span style={{ color: 'var(--accent)' }}>Fair distribution.</span>
        </h1>
        <p style={{
          fontSize: '18px',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          maxWidth: '520px',
        }}>
          Automatically assign service requests to providers with guaranteed fairness, concurrency safety, and real-time updates.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {[
          { href: '/request-service', icon: '📋', title: 'Request Service', desc: 'Submit a service enquiry as a customer', borderColor: '#3b5bdb' },
          { href: '/dashboard', icon: '📊', title: 'Provider Dashboard', desc: 'Monitor leads, quotas, and assignments in real-time', borderColor: '#2ecc71' },
          { href: '/test-tools', icon: '🔧', title: 'Test Tools', desc: 'Simulate webhooks, concurrency, and quota resets', borderColor: '#f39c12' },
        ].map(({ href, icon, title, desc }) => (
          <Link key={href} href={href} style={{
            textDecoration: 'none',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '28px 24px',
            display: 'block',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '16px' }}>{icon}</div>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '17px',
              marginBottom: '8px',
              color: 'var(--text-primary)',
            }}>{title}</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</p>
          </Link>
        ))}
      </div>

      <div style={{
        marginTop: '48px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '28px 32px',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: '16px',
          marginBottom: '16px',
          color: 'var(--text-primary)',
        }}>Distribution Rules</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {[
            { service: 'Service 1', mandatory: 'Provider 1', pool: 'Providers 2, 3, 4' },
            { service: 'Service 2', mandatory: 'Provider 5', pool: 'Providers 6, 7, 8' },
            { service: 'Service 3', mandatory: 'Provider 1 + 4', pool: 'Providers 2, 3, 5, 6, 7, 8' },
          ].map(({ service, mandatory, pool }) => (
            <div key={service} style={{ background: 'var(--surface-alt)', borderRadius: '10px', padding: '16px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{service}</div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Mandatory:</span> {mandatory}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Pool:</span> {pool}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
