import { useQuery } from '@tanstack/react-query';
import type { ExperimentDifficulty } from '@eduotaga/types';
import { api } from '@/services/api';
import { isNotFound } from '@/services/experiment-loading';

export interface UseExperimentsFilters {
  subjectId?: string;
  categoryId?: string;
  difficulty?: ExperimentDifficulty;
}

export function useExperiments(filters: UseExperimentsFilters = {}) {
  return useQuery({
    queryKey: ['experiments', filters],
    queryFn: () => api.getExperiments(filters),
  });
}

export function useExperiment(slug: string) {
  return useQuery({
    queryKey: ['experiment', slug],
    queryFn: ({ signal }) => api.getExperiment(slug, signal),
    enabled: Boolean(slug),
    retry: (failureCount, error) => failureCount < 1 && !isNotFound(error),
  });
}
