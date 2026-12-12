import type { CategoryId, ExperimentDifficulty } from '@eduotaga/types';
import { Anchor, Atom, Cpu, FlaskConical, Leaf, Settings, Sigma, Terminal, type LucideIcon } from 'lucide-react';

/** One colour and icon per subject, shared by every experiment card. */
export const CATEGORY_STYLE: Record<CategoryId, { icon: LucideIcon; bg: string; label: string }> = {
  physics: { icon: Atom, bg: 'bg-neo-purple', label: 'Physics' },
  chemistry: { icon: FlaskConical, bg: 'bg-neo-orange', label: 'Chemistry' },
  biology: { icon: Leaf, bg: 'bg-neo-pink', label: 'Biology' },
  electronics: { icon: Cpu, bg: 'bg-neo-green', label: 'Electronics' },
  mechanical: { icon: Settings, bg: 'bg-neo-yellow', label: 'Mechanical' },
  mathematics: { icon: Sigma, bg: 'bg-neo-yellow', label: 'Mathematics' },
  marine: { icon: Anchor, bg: 'bg-sky-300', label: 'Marine' },
  computer: { icon: Terminal, bg: 'bg-neo-yellow', label: 'Computer' },
};

export function categoryStyle(id: CategoryId) {
  return CATEGORY_STYLE[id] ?? { icon: FlaskConical, bg: 'bg-neo-purple', label: 'Lab' };
}

export const DIFFICULTY_STYLE: Record<ExperimentDifficulty, { label: string; dot: string }> = {
  beginner: { label: 'Beginner', dot: 'bg-emerald-500' },
  intermediate: { label: 'Intermediate', dot: 'bg-amber-500' },
  advanced: { label: 'Advanced', dot: 'bg-rose-500' },
};
