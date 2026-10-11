import { PageFrame } from "@/app/site-shell";
import { ProfileForm } from "./profile-form";
import { LearningActivity } from "@/app/learning-activity";
import { AvatarPicker } from "./avatar-picker";
export default function Profile() {
  return (
    <PageFrame>
      <ProfileForm />
      <AvatarPicker />
      <LearningActivity preferences />
      <div className="mt-6 flex flex-wrap gap-5 text-cyan-300 underline">
        <a href="/welcome">Replay the welcome</a>
        <a href="/newsletter">Newsletter preferences</a>
        <a href="/portfolio">My private portfolio</a>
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
