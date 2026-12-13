import type { Metadata } from 'next';
import { PRIVACY_SECTIONS } from '@eduotaga/constants';
import { LegalDocument } from '@/components/legal/legal-document';
import { canonical } from '@/lib/seo';
export const metadata: Metadata = { title: "Privacy Policy", description: "How OTAGA handles information on edu.otaga.in and the EDUOTAGA Android app.", ...canonical('/privacy') };
export default function Page() { return <LegalDocument title="Privacy Policy" intro="How OTAGA handles information on edu.otaga.in and the EDUOTAGA Android app." sections={PRIVACY_SECTIONS} />; }
