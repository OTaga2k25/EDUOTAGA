import Link from 'next/link';
import { LEGAL_EMAIL, LEGAL_UPDATED } from '@eduotaga/constants';

export function LegalDocument({ title, intro, sections }: { title: string; intro: string; sections: readonly { title: string; body: string }[] }) {
  return <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
    <Link href="/about" className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">← About EDUOTAGA</Link>
    <header className="neo-card-no-hover mt-3 rounded-2xl bg-neo-yellow/20 p-5 sm:p-7">
      <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">EDUOTAGA · Information & policies</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed sm:text-base">{intro}</p>
      <p className="mt-3 text-xs text-muted-foreground">Last updated: {LEGAL_UPDATED}</p>
    </header>
    <div className="mt-5 space-y-5 rounded-2xl border border-border bg-background p-5 sm:p-7">
      {sections.map(section => <section key={section.title}>
        <h2 className="text-lg font-black">{section.title}</h2>
        <p className="mt-2 text-sm leading-7 text-foreground/90 sm:text-base">{section.body}</p>
      </section>)}
      <section className="border-t border-border pt-5">
        <h2 className="text-lg font-black">Contact OTAGA</h2>
        <p className="mt-2 break-words text-sm leading-7">Questions or concerns: <a className="font-bold underline underline-offset-4" href={'mailto:' + LEGAL_EMAIL}>{LEGAL_EMAIL}</a>.</p>
      </section>
    </div>
    <nav aria-label="Related policies" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
      <Link href="/privacy" className="underline">Privacy Policy</Link><Link href="/legal" className="underline">Legal Disclaimer</Link><Link href="/terms" className="underline">Terms of Use</Link><Link href="/licenses" className="underline">Licences</Link>
    </nav>
  </article>;
}
