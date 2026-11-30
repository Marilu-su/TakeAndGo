import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandMark } from './brand-mark';

export function AuthLayout({ children }: { children: ReactNode }) {
  return <main className="tg-entry tg-auth">
    <div className="tg-entry-grid">
      <div className="tg-hero">
        <Link href="/" className="tg-brand-link"><BrandMark /><span>Take&amp;Go</span></Link>
        <p>Pedí por adelantado. Retirá en tu buffet.</p>
      </div>
      {children}
    </div>
  </main>;
}
