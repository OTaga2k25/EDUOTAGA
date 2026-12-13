import type { Metadata } from 'next';
import { LEGAL_SECTIONS } from '@eduotaga/constants';
import { LegalDocument } from '@/components/legal/legal-document';
import { canonical } from '@/lib/seo';
export const metadata: Metadata = { title: "Legal Disclaimer", description: "Learn about the purpose, scientific limitations and independent status of EDUOTAGA.", ...canonical('/legal') };
export default function Page() { return <LegalDocument title="Legal Disclaimer" intro="Learn about the purpose, scientific limitations and independent status of EDUOTAGA." sections={LEGAL_SECTIONS} />; }
