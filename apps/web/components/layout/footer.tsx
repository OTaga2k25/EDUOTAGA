import Link from 'next/link';
import { SITE_NAME, LEARNING_NOTICE } from '@eduotaga/constants';

export function Footer() {
  return (
    <footer className="mt-12 border-t-2 border-black bg-neo-yellow/20 dark:border-white dark:bg-neo-yellow/10 sm:mt-24">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div className="min-w-0">
            <p className="text-xl font-black tracking-tight">{SITE_NAME}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-foreground/80">Independent virtual labs for students, developed by <a href="https://otaga.in/" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4">OTAGA (otaga.in)</a>.</p>
          </div>
          <nav aria-label="Explore" className="flex flex-col items-start gap-2 text-sm">
            <h2 className="font-black">Explore</h2>
            <Link href="/subjects" className="py-1 hover:underline">Subjects</Link>
            <Link href="/experiments" className="py-1 hover:underline">Experiments</Link>
            <Link href="/help" className="py-1 hover:underline">Help &amp; support</Link>
          </nav>
          <nav aria-label="Information and policies" className="flex flex-col items-start gap-2 text-sm">
            <h2 className="font-black">Information</h2>
            {([['/about','About EDUOTAGA'],['/privacy','Privacy Policy'],['/legal','Legal Disclaimer'],['/terms','Terms of Use'],['/licenses','Open-source licences']] as const).map(([href,label])=><Link key={href} href={href} className="py-1 hover:underline">{label}</Link>)}
          </nav>
        </div>
        <div className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-foreground/75">
          <p>{LEARNING_NOTICE}</p>
          <p className="mt-2">© {new Date().getFullYear()} EDUOTAGA contributors.</p>
        </div>
      </div>
    </footer>
  );
}
