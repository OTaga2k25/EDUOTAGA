import type { Metadata } from 'next';
import { LegalDocument } from '@/components/legal/legal-document';
import { canonical } from '@/lib/seo';
export const metadata: Metadata = { title:'Open-source licences', description:'Software licensing and third-party rights.', ...canonical('/licenses') };
export default function LicencesPage(){return <><LegalDocument title="Open-source licences" intro="EDUOTAGA is built with open-source software. Third-party rights are respected separately." sections={[
{title:'EDUOTAGA repository',body:'The repository includes an MIT licence. Its terms apply to software and material that the contributors have the right to license. The licence does not grant rights to third-party content or trademarks.'},
{title:'Third-party software and educational references',body:'The platform uses libraries including Next.js, React, Expo and Three.js. Each dependency remains subject to its own licence and required notices. References to educational resources do not imply endorsement or permission to reproduce those resources.'},
{title:'Attribution and concerns',body:'If you believe an attribution is missing or a resource infringes your rights, please contact OTAGA with the relevant page and details.'}
]}/><div className="mx-auto max-w-3xl px-4 pb-8 sm:px-6"><a className="font-bold underline" href="https://github.com/OTaga2k25/EDUOTAGA/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Read the repository MIT licence</a></div></>;}
