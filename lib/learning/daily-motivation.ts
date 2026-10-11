import type { RewardSummary } from './rewards';

const messages = {
  beginning: [
    'One meaningful lesson today can change what you are capable of tomorrow.',
    'Start with one idea. Understanding it is progress.',
    'Your future skills are shaped by what you practise today.',
  ],
  returning: [
    'You can return at your own pace. The work you have done still counts.',
    'A pause does not erase what you have learned. Begin with one small step.',
    'Welcome back. Choose one useful thing to practise today.',
  ],
  consistent: [
    'Your steady practice is adding up. Give yourself credit for showing up.',
    'Progress is sometimes one problem you stayed with long enough to understand.',
    'Keep building the habit that works for you, one meaningful activity at a time.',
  ],
  active: [
    'You made progress today. Give yourself time to let it settle.',
    'Today you practised a skill. That is work worth recognising.',
    'Take what you learned today into the next small challenge.',
  ],
} as const;

export function dailyMotivation(summary: Pick<RewardSummary, 'today' | 'todayXP' | 'currentStreak' | 'lastDay'>): string {
  const group = summary.todayXP > 0
    ? summary.currentStreak >= 7 ? messages.consistent : messages.active
    : summary.lastDay && summary.currentStreak === 0 ? messages.returning : messages.beginning;
  // Stable within a learner's local learning day, varied across days.
  const day = Number(summary.today.replaceAll('-', ''));
  return group[day % group.length];
}
