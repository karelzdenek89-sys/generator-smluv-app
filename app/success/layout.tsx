import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Stav platby a stažení dokumentu',
  robots: { index: false, follow: false, noarchive: true },
};

export default function SuccessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
