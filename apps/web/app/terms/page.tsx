import type { Metadata } from 'next';
import { TERMS_SECTIONS } from '@eduotaga/constants';
import { LegalDocument } from '@/components/legal/legal-document';
import { canonical } from '@/lib/seo';
export const metadata: Metadata = { title: "Terms of Use", description: "Conditions for using the EDUOTAGA educational platform.", ...canonical('/terms') };
export default function Page() { return <LegalDocument title="Terms of Use" intro="Conditions for using the EDUOTAGA educational platform." sections={TERMS_SECTIONS} />; }
