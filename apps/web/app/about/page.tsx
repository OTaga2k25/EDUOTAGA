import type { Metadata } from 'next';
import Link from 'next/link';
import { FlaskConical, ShieldCheck, Scale, FileText, BookOpen, Mail } from 'lucide-react';
import { LEARNING_NOTICE, LEGAL_EMAIL } from '@eduotaga/constants';
import { canonical } from '@/lib/seo';
export const metadata: Metadata = { title: 'About EDUOTAGA', description: 'Independent virtual labs by OTAGA. Educational purpose, privacy, safety and policies.', ...canonical('/about') };
const links = [
  { href:'/privacy', title:'Privacy Policy', description:'Information, device storage and children’s privacy.', icon:ShieldCheck },
  { href:'/legal', title:'Legal Disclaimer', description:'Educational scope, scientific accuracy and safety.', icon:Scale },
  { href:'/terms', title:'Terms of Use', description:'Conditions for using the platform.', icon:FileText },
  { href:'/licenses', title:'Open-source licences', description:'Software rights and acknowledgements.', icon:BookOpen },
];
export default function AboutPage() { return <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
  <header className="neo-card-no-hover bg-neo-purple/30 p-6 sm:p-8"><FlaskConical aria-hidden="true" className="mb-4 h-10 w-10"/><p className="text-xs font-black uppercase tracking-widest">Developed by OTAGA</p><h1 className="mt-2 text-3xl font-black sm:text-5xl">About EDUOTAGA</h1><p className="mt-3 max-w-xl text-base leading-relaxed">Explore selected science and technology experiments through interactive virtual labs. No account is required to access the current learning experience.</p><p className="mt-5 border-t border-border pt-4 text-sm font-semibold">{LEARNING_NOTICE}</p></header>
  <div className="mt-6 grid gap-3 sm:grid-cols-2">{links.map(({href,title,description,icon:Icon})=><Link key={href} href={href} className="neo-card flex items-start gap-3 p-4"><Icon aria-hidden="true" className="mt-1 h-6 w-6 shrink-0"/><div><h2 className="font-black">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div></Link>)}</div>
  <section className="mt-6 rounded-xl border border-border p-5"><h2 className="flex items-center gap-2 text-lg font-black"><Mail className="h-5 w-5"/> Report an issue</h2><p className="mt-2 text-sm leading-relaxed">Tell us about scientific errors, technical issues, privacy or copyright concerns. Include the experiment title and a description, not student personal details. Children should ask a parent, guardian or teacher for help.</p><a href={'mailto:'+LEGAL_EMAIL} className="mt-3 inline-flex min-h-11 items-center break-all font-bold underline">{LEGAL_EMAIL}</a></section>
</div>; }
