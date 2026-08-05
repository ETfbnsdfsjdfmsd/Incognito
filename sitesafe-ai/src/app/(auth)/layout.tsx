import Link from 'next/link';
import { HardHat } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <header className="border-b border-ink-100 bg-white">
        <div className="container-page flex h-16 items-center">
          <Link href="/" className="flex items-center gap-2 font-bold text-ink-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-500">
              <HardHat className="h-5 w-5 text-ink-900" />
            </span>
            <span className="text-lg tracking-tight">SiteSafe AI</span>
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
    </div>
  );
}
