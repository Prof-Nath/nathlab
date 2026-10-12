"use client";
import { lazy, Suspense } from 'react';
import { useAccount } from './site-shell';
import { PublicLanding } from './public-landing';

const LearnerDashboard = lazy(() => import('./learner-dashboard'));

export default function Home() {
  const { account, loading, error, refresh } = useAccount();
  if (loading) return <div className="public-loading" role="status">Loading your learning space…</div>;
  if (error) return <div className="public-loading" role="alert">{error} <button className="underline" onClick={() => void refresh()}>Retry</button></div>;
  if (!account?.signedIn) return <PublicLanding />;
  return <Suspense fallback={<div className="public-loading" role="status">Opening your dashboard…</div>}><LearnerDashboard /></Suspense>;
}
