import { PageFrame } from "@/app/site-shell";
import { ProfileForm } from "./profile-form";
import { LearningActivity } from "@/app/learning-activity";
import { AvatarPicker } from "./avatar-picker";
import { DataControls } from './data-controls';
export default function Profile() {
  return (
    <PageFrame>
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow">YOUR LEARNING IDENTITY</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">A profile that grows with you.</h1>
        <p className="mt-3 leading-7 text-muted-foreground">Choose how you appear in your learning space, manage your preferences and revisit the work you have built.</p>
      </header>
      <ProfileForm />
      <AvatarPicker />
      <LearningActivity preferences />
      <DataControls />
      <div className="mt-6 flex flex-wrap gap-5 text-cyan-300 underline">
        <a href="/welcome">Replay the welcome</a>
        <a href="/newsletter">Newsletter preferences</a>
        <a href="/portfolio">My private portfolio</a>
        <a href="/portfolio#career-profile">LinkedIn career profile tools</a>
        <a href="/labs">Practical labs</a>
        <a href="/my-learning">My learning progress</a>
        <a href="/privacy">Privacy and data</a>
        <a href="/signout-with-chatgpt?return_to=%2F" target="_top">
          Sign out
        </a>
      </div>
    </PageFrame>
  );
}
