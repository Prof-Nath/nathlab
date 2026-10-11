"use client";
import { useState } from 'react';
import { LearnerAvatar, avatarChoices } from '@/components/learner-avatar';
import { useAccount } from '@/app/site-shell';

export function AvatarPicker() {
  const { account, refresh } = useAccount();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  if (!account?.signedIn || !account.profile) return null;
  const selected = account.profile.avatar || 'neutral';
  async function choose(avatar: typeof avatarChoices[number]) {
    if (saving || selected === avatar) return;
    setSaving(true); setMessage('');
    try {
      const response = await fetch('/api/account', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ avatar }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || 'Could not save your character.');
      await refresh();
      setMessage('Character saved to your profile.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your character.');
    } finally { setSaving(false); }
  }
  return <section className="panel mt-6" aria-labelledby="avatar-title">
    <h2 id="avatar-title" className="text-xl font-semibold">Your learner character</h2>
    <p className="mt-2 text-sm text-slate-300">Choose a character you like. Your choice does not describe your gender, and you can change it anytime.</p>
    <div className="mt-5 flex flex-wrap gap-3">
      {avatarChoices.map(choice => <button key={choice} type="button" disabled={saving} aria-pressed={selected === choice} onClick={() => void choose(choice)} className={`flex min-h-24 min-w-24 flex-col items-center gap-2 rounded-2xl border p-3 capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${selected === choice ? 'border-cyan-300 bg-cyan-300/10' : 'border-foreground/20 hover:border-cyan-300/50'}`}>
        <LearnerAvatar choice={choice} size={54}/><span>{choice}</span>
      </button>)}
    </div>
    <p role="status" className="mt-3 text-sm text-cyan-200">{message}</p>
  </section>;
}
