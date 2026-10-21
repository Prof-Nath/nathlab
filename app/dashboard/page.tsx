"use client";
import { lazy, Suspense } from 'react';
import { useAccount } from '../site-shell';
const LearnerDashboard = lazy(() => import('../learner-dashboard'));
export default function Dashboard() {
  const { account, loading, error, refresh } = useAccount();
  if (loading) return <div className="public-loading" role="status">Loading your learning space…</div>;
  if (error) return <div className="public-loading" role="alert">{error} <button onClick={() => void refresh()}>Retry</button></div>;
  if (!account?.signedIn) return <main className="public-wrap public-section"><h1>Your learning space</h1><p>Sign in to reopen your saved progress.</p><a href="/signin-with-chatgpt?return_to=%2Fdashboard" target="_top">Sign in with ChatGPT</a><p><a href="/">Back to the introduction</a></p></main>;
  return <Suspense fallback={<div role="status">Opening your dashboard…</div>}><LearnerDashboard /></Suspense>;
}
