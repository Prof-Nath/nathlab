export const avatarChoices = ['neutral', 'masculine', 'feminine'] as const;
export type AvatarChoice = (typeof avatarChoices)[number];

export function LearnerAvatar({ choice = 'neutral', size = 44 }: { choice?: AvatarChoice; size?: number }) {
  const palette = choice === 'masculine'
    ? { skin: '#bc7957', hair: '#17233a', shirt: '#47c5d9' }
    : choice === 'feminine'
      ? { skin: '#a96d4d', hair: '#282038', shirt: '#a597f7' }
      : { skin: '#c58b65', hair: '#293c48', shirt: '#62bfa9' };
  return (
    <svg className="learner-avatar shrink-0" width={size} height={size} viewBox="0 0 80 80" role="img" aria-label={`${choice} learner character`}>
      <circle cx="40" cy="40" r="39" fill="#153246" stroke="#67e8f9" strokeOpacity=".35" />
      <path d="M12 75c2-14 13-23 28-23s26 9 28 23" fill={palette.shirt} />
      {choice === 'feminine' && <path d="M20 39c0-22 7-31 20-31s20 9 20 31v25l-11-8H31l-11 8z" fill={palette.hair} />}
      <ellipse cx="40" cy="37" rx="17" ry="21" fill={palette.skin} />
      {choice !== 'feminine' && <path d={choice === 'masculine' ? 'M23 32c0-19 10-24 19-24 13 0 20 10 17 25-7-7-13-8-19-7-7 0-11 2-17 6z' : 'M22 34c-2-17 7-26 19-26 12 0 21 9 17 27-6-4-9-10-10-15-6 7-16 11-26 14z'} fill={palette.hair} />}
      <circle cx="34" cy="39" r="1.8" fill="#182032" /><circle cx="47" cy="39" r="1.8" fill="#182032" />
      <path d="M36 48q4 3 8 0" fill="none" stroke="#6d3f3a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="40" cy="40" r="39" fill="none" stroke="#67e8f9" strokeOpacity=".2" />
    </svg>
  );
}
