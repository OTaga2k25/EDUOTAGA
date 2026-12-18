import type { Metadata } from 'next';
import { canonical } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Learn: Ultralearn BSc Physics',
  description:
    'Learn the full BSc Physics course, the way IIT and MIT teach it, in focused sprints: recall, worked examples, simulator predictions, step-checked problems, spaced review, and links to EDUOTAGA labs.',
  ...canonical('/learn'),
};

/**
 * Ultralearn is a self-contained HTML/CSS/JS app in public/ultralearn/, embedded
 * the same way as an experiment simulation, so the mobile app can show it in a
 * WebView later without a second implementation.
 */
export default function LearnPage() {
  return (
    <div className="h-[calc(100dvh-5rem)] w-full">
      <iframe
        src="/ultralearn/index.html"
        title="Ultralearn: BSc Physics"
        className="block h-full w-full border-0"
        allow="accelerometer; gyroscope"
      />
    </div>
  );
}
