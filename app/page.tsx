import { PublicLanding } from './public-landing';

// The public introduction must remain available even with a returning session
// or an unavailable account request. Learner progress lives at /dashboard.
export default function Home() { return <PublicLanding />; }
