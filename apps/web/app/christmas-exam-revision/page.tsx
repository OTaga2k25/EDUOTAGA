import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/json-ld';
import { absoluteUrl, breadcrumbSchema, canonical, SITE_URL } from '@/lib/seo';
import { listExperiments } from '@/services/experiments-service';

const path = '/christmas-exam-revision';
const title = 'Kerala Plus One & Plus Two Christmas Exam Revision';
const description = 'Revise Kerala higher secondary science for Christmas exams with free online physics, chemistry and biology virtual labs, practical topics and study tips.';

export const metadata: Metadata = {
  title,
  description,
  ...canonical(path),
  openGraph: { type: 'website', url: absoluteUrl(path), title, description },
  twitter: { card: 'summary', title, description },
};

const sections = [
  { id: 'physics', name: 'Physics', topics: 'Measurements, mechanics, electricity, optics and electronics.', slugs: ['vernier-calipers', 'screw-gauge', 'simple-pendulum', 'hookes-law', 'surface-tension', 'ohms-law-series-parallel', 'meter-bridge-resistance', 'lens-focal-length-3d', 'prism-minimum-deviation-3d', 'concave-mirror-3d'] },
  { id: 'chemistry', name: 'Chemistry', topics: 'Volumetric analysis, qualitative analysis, reaction rates and electrochemistry.', slugs: ['acid-base-titration', 'kmno4-redox-titration', 'salt-analysis', 'organic-functional-groups', 'chemical-kinetics', 'electrochemical-cell'] },
  { id: 'biology', name: 'Biology (Botany and Zoology)', topics: 'Cell biology, plant physiology, reproduction, genetics and ecology.', slugs: ['mitosis-onion-root-tip', 'plasmolysis', 'potato-osmometer', 'stomatal-distribution', 'hydrilla-photosynthesis', 'flower-dissection', 'mendelian-inheritance', 'quadrat-method', 'salivary-amylase'] },
] as const;

export default async function ChristmasExamRevisionPage() {
  const catalog = await listExperiments();
  const bySlug = new Map(catalog.map((lab) => [lab.slug, lab]));
  const groups = sections.map((section) => ({
    ...section,
    labs: section.slugs.flatMap((slug) => {
      const lab = bySlug.get(slug);
      return lab && lab.categoryId === section.id ? [lab] : [];
    }),
  }));
  const labs = groups.flatMap((group) => group.labs);
  return (
    <article className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd schema={[
        breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Christmas exam revision', path }]),
        { '@type': 'CollectionPage', '@id': absoluteUrl(path) + '#collection', url: absoluteUrl(path), name: title, description, inLanguage: 'en', isPartOf: { '@id': SITE_URL + '/#website' }, mainEntity: { '@type': 'ItemList', numberOfItems: labs.length, itemListElement: labs.map((lab, i) => ({ '@type': 'ListItem', position: i + 1, name: lab.title, url: absoluteUrl('/experiments/' + lab.slug) })) } },
      ]} />
      <header className="space-y-4">
        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Free virtual science labs · Exam preparation</p>
        <h1 className="text-3xl font-black tracking-tight sm:text-5xl">Kerala Plus One &amp; Plus Two Christmas Exam Revision</h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">Preparing for your Class 11 or Class 12 second-term science exam? Practise selected physics, chemistry and biology concepts with interactive virtual experiments. Use this guide alongside your SCERT Kerala or school-prescribed textbook and the portions announced by your teacher.</p>
        <p className="text-sm text-muted-foreground">This is an independent revision resource, not an official DHSE/SCERT question paper, syllabus, timetable or prediction. The topic list is not a verified class-wise exam portion list. Simulations are under ongoing scientific review; confirm important results with your textbook and teacher.</p>
        <nav aria-label="Revision subjects" className="flex flex-wrap gap-2">
          {groups.map((group) => <a key={group.id} href={'#' + group.id} className="rounded-full border-2 border-current px-4 py-2 text-sm font-bold hover:underline">{group.name}</a>)}
        </nav>
      </header>
      <section className="rounded-2xl border-2 border-current p-5">
        <h2 className="text-xl font-black">How to revise science practicals before an exam</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>Read the aim, principle and relevant formula in your textbook.</li>
          <li>Open a virtual lab and identify the apparatus and its least count, where applicable.</li>
          <li>Change one variable at a time; note readings, units, observations and graphs.</li>
          <li>Recalculate one result independently and explain the expected trend in your own words.</li>
          <li>Review sources of error and precautions with your teacher. Revisit the topic if your result differs.</li>
        </ol>
      </section>
      {groups.map((group) => (
        <section id={group.id} key={group.id} className="scroll-mt-24 space-y-4">
          <h2 className="text-2xl font-black">{group.name} Christmas exam revision</h2>
          <p className="text-muted-foreground">{group.topics} Select the experiments that match your prescribed exam portions.</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {group.labs.map((lab) => (
              <li key={lab.id}>
                <Link href={'/experiments/' + lab.slug} className="block h-full rounded-xl border border-border bg-background p-4 hover:border-current focus-visible:outline-2">
                  <h3 className="font-bold">{lab.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{lab.summary}</p>
                  <span className="mt-3 inline-block text-sm font-bold text-primary">Open virtual experiment</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={'/experiments?categoryId=' + group.id} className="inline-flex min-h-11 items-center font-bold text-primary hover:underline">Browse all {group.id} labs</Link>
        </section>
      ))}
      <section className="space-y-3 border-t border-border pt-6">
        <h2 className="text-xl font-black">Can I practise experiments without a physical lab?</h2>
        <p className="text-muted-foreground">EDUOTAGA provides browser-based simulations for revision. They complement, but do not replace, supervised school laboratory work. Do not attempt real chemical or biological procedures at home based on simulations.</p>
        <Link href="/experiments" className="inline-flex min-h-11 items-center font-bold text-primary hover:underline">Explore the complete virtual lab catalog</Link>
      </section>
    </article>
  );
}
