import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { CategoryId, ExperimentDifficulty } from '@eduotaga/types';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** One colour and icon per subject; matches the web dashboard cards. */
export const CATEGORY_STYLE: Record<CategoryId, { icon: IconName; bg: string; label: string }> = {
  physics: { icon: 'planet', bg: '#c4b5fd', label: 'Physics' },
  chemistry: { icon: 'flask', bg: '#fb923c', label: 'Chemistry' },
  biology: { icon: 'leaf', bg: '#f9a8d4', label: 'Biology' },
  electronics: { icon: 'hardware-chip', bg: '#86efac', label: 'Electronics' },
  mechanical: { icon: 'settings', bg: '#fde047', label: 'Mechanical' },
  mathematics: { icon: 'calculator', bg: '#fde047', label: 'Mathematics' },
  marine: { icon: 'boat', bg: '#7dd3fc', label: 'Marine' },
  computer: { icon: 'terminal', bg: '#fde047', label: 'Computer' },
};

export function categoryStyle(id: CategoryId) {
  return CATEGORY_STYLE[id] ?? { icon: 'flask' as IconName, bg: '#c4b5fd', label: 'Lab' };
}

export const DIFFICULTY_STYLE: Record<ExperimentDifficulty, { label: string; dot: string }> = {
  beginner: { label: 'Beginner', dot: '#10b981' },
  intermediate: { label: 'Intermediate', dot: '#f59e0b' },
  advanced: { label: 'Advanced', dot: '#f43f5e' },
};
