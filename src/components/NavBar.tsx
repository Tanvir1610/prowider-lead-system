'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavBar() {
  const pathname = usePathname();
  const links = [
    { href: '/request-service', label: 'Request Service' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/test-tools', label: 'Test Tools' },
  ];
  return (
    <nav style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '0 32px',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <Link href="/" style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: '20px',
        color: 'var(--accent)',
        textDecoration: 'none',
        letterSpacing: '-0.5px',
      }}>
        Prowider
      </Link>
      <div style={{ display: 'flex', gap: '4px' }}>
        {links.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} style={{
              padding: '6px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: active ? 600 : 500,
              color: active ? 'var(--accent)' : 'var(--text-secondary)',
              textDecoration: 'none',
              background: active ? 'var(--accent-light)' : 'transparent',
              transition: 'all 0.15s',
            }}>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
