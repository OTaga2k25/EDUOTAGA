import type { Metadata } from 'next';
import {
  LEARNING_PATH_STEPS,
  MOCK_CONTINUE_LEARNING,
  MOCK_DASHBOARD_STATS,
} from '@eduotaga/constants';
import { JsonLd } from '@/components/seo/json-ld';
import { breadcrumbSchema, canonical } from '@/lib/seo';
import { ChristmasRevisionBanner, ChristmasSnow } from '@/components/dashboard/christmas-theme';
import { WelcomeBanner } from '@/components/dashboard/welcome-banner';
import { LearningPath } from '@/components/dashboard/learning-path';
import { ContinueLearningClient } from '@/components/dashboard/continue-learning-client';
import { PopularExperiments } from '@/components/dashboard/popular-experiments';
import { RecommendedList } from '@/components/dashboard/recommended-list';
import { SubjectsGrid } from '@/components/dashboard/subjects-grid';
import { SearchBar } from '@/components/search/search-bar';
import { listExperiments } from '@/services/experiments-service';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = {
  // `title.absolute` opts out of the "%s · EDUOTAGA" template so the
  // homepage title isn't the brand name repeated twice.
  title: {
    absolute: 'EDUOTAGA - Free Online Virtual Science Laboratory',
  },
  // Kept under ~160 characters so it isn't truncated in search results.
  description:
    'Run physics, chemistry, biology, electronics and computer science experiments in your browser. ' +
    'EDUOTAGA is a free, open-source virtual laboratory for students.',
  ...canonical('/'),
};

export default async function HomePage() {
  const experiments = await listExperiments();
  const popular = experiments.slice(0, 4);
  const recommended = experiments.slice(0, 3);
  const subjectCounts: Record<string, number> = {};
  for (const experiment of experiments) subjectCounts[experiment.categoryId] = (subjectCounts[experiment.categoryId] ?? 0) + 1;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 sm:gap-8 sm:px-6 sm:py-8">
      <JsonLd schema={breadcrumbSchema([{ name: 'Home', path: '/' }])} />
      <WelcomeBanner />
      <ChristmasRevisionBanner />
      <ChristmasSnow />

      <div className="sm:hidden -mt-2">
        <Suspense fallback={null}>
          <SearchBar />
        </Suspense>
      </div>

      <div className="hidden sm:block">
        <SubjectsGrid counts={subjectCounts} />
      </div>
      <div className="hidden sm:block">
        <LearningPath steps={LEARNING_PATH_STEPS} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <ContinueLearningClient experiments={experiments} />

          <div className="sm:hidden">
            <SubjectsGrid counts={subjectCounts} />
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-end sm:hidden px-1 mt-2">
              <h2 className="font-black text-[18px] text-foreground tracking-tight">Popular Experiments</h2>
              <Link href="/experiments" className="text-sm font-bold text-neo-blue hover:underline mb-0.5">
                View all
              </Link>
            </div>
            <PopularExperiments experiments={popular} />
          </div>
        </div>

        <div className="hidden lg:block">
          <RecommendedList experiments={recommended} />
        </div>
      </div>

    </div>
  );
}
