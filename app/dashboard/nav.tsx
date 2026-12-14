'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from './ui';

export default function DashboardNav({ counts }: { counts: { requests: number; offers: number } }) {
  const path = usePathname();
  const items = [
    { href: '/dashboard', label: 'Overview', icon: 'overview' },
    { href: '/dashboard/requests', label: 'Requests', icon: 'requests', count: counts.requests },
    { href: '/dashboard/offers', label: 'Offers & slots', icon: 'offers', count: counts.offers },
    { href: '/dashboard/reports', label: 'Safety reports', icon: 'requests' },
    { href: '/dashboard/settings', label: 'Settings & costs', icon: 'offers' },
    { href: '/dashboard/report', label: 'Sponsor report', icon: 'report' },
  ];
  return <nav className="lk-nav" aria-label="Dashboard">
    {items.map(item => {
      const current = item.href === '/dashboard' ? path === item.href : path === item.href || path.startsWith(item.href + '/');
      return <Link key={item.href} href={item.href} className="lk-nav__item" aria-current={current ? 'page' : undefined}>
        <Icon name={item.icon} /><span>{item.label}</span>{item.count !== undefined && <span className="lk-nav__count">{item.count}</span>}
      </Link>;
    })}
  </nav>;
}
