import { PageFrame } from "@/app/site-shell";
import { brand, contacts } from "@/lib/site-config";
export default function Privacy() {
  return (
    <PageFrame>
      <article className="panel prose-copy max-w-3xl">
        <p className="eyebrow">YOUR DATA</p>
        <h1>What {brand.name} records</h1>
        <p>This describes current beta functionality. Full privacy and legal launch review remains pending.</p>
        <p>
          Your account identifies you through the site’s sign-in service. When
          you save a profile, we store your learner name, account email,
          optional LinkedIn profile link and analytics preference. Your LinkedIn
          link is private and does not connect your LinkedIn account. You can edit it or clear it and save your profile to remove it. A self-declared profile URL does not verify identity.
        </p>
        <h2>Optional activity analytics</h2>
        <p>
          Activity collection starts only if you opt in on your profile. The
          site records page visits and clicks on a fixed set of internal links,
          including navigation to portfolio preparation and LinkedIn URL settings, with the time, learner name and account email available to the owner.
          It does not collect your keystrokes, drill code, passwords or external
          browsing history.
        </p>
        <p>
          The dashboard is not a complete count of everyone who sees a shared
          link. A link preview or someone who never opens the site is not
          counted. Visitors who do not opt in are also excluded. Repeat page
          loads count as repeat visits, while distinct signed-in accounts are
          counted separately.
        </p>
        <p>
          You can turn analytics off in your profile. This stops new records and
          removes the account association from past records. Their event counts
          remain, with no name or email. Activity is currently retained until
          the owner removes it; automated retention limits have not been
          configured.
        </p>
        <h2>Learner-controlled LinkedIn preparation</h2>
        <p>Your career panel is private. It prepares text from accepted project reviews; separate project snapshots and issued learning records require additional learner consent in Evidence controls. Private README excerpts, repository URLs and internal submission identifiers are excluded from generated descriptions. Custom descriptions stay in the page session. A repository link is included in a post draft only when you explicitly choose it and confirm it is safe to share.</p>
        <p>Copying text does not post it. Opening LinkedIn takes you to an external service where you choose what to paste, the audience and whether to publish. No LinkedIn API, embedded tracking script or automatic sharing is active. We do not track who views a LinkedIn profile, external posting or inbound LinkedIn referrals. Removing a saved URL here does not remove posts you publish on LinkedIn.</p>
        <h2>Project sharing and certificate controls</h2><p>Private work is not published automatically. Evidence controls let you write a separate project title, summary and contribution tied to your accepted submitted version. Repository inclusion is off by default. Review the exact fields before consenting. Links follow the private Site’s approved-viewer policy; this beta has no world-public directory.</p><p>Removing a shared copy erases its shared text and disables its link. A minimal reference tombstone is retained to prevent replay. Removal cannot erase copies made elsewhere. Saved-draft removal is separate: submitted versions, reviews, progress and XP remain. Full account deletion/export still requires an authenticated support request and owner handling; no universal retention policy is claimed.</p><p>Certificate requests preserve your display name, evidence references and completion timestamps. Owner issuance and any revocation create an integrity record. Certificates remain private until you choose sharing. Valid verification exposes your display name, pathway, reference and issue date; invalid/revoked verification hides your name and private reason. You can withdraw sharing or permanently revoke a record. These are learning records, not externally accredited qualifications.</p><h2>Newsletter</h2>
        <p>
          We store your account email, subscription status and the dates you
          subscribe or change your preference. Newsletter consent is separate
          from analytics consent. Unsubscribing stops future updates; your
          inactive subscription record is retained. Email delivery is not
          connected yet.
        </p>
        <h2>Learning work</h2>
        <p>
          When you choose a primary path, we store your selection, current
          lesson, reasoning checks, drill completion and lesson checkpoints in
          your account. Save draft stores your code too; passing Check drill
          also saves it. Unsaved edits remain on the current page. This learning
          data supports the service independently of optional activity
          analytics. Preview work is not saved to an account. Earlier
          browser-only practice can be imported after you confirm it belongs to
          you. Python runs on your device; its practice results are not verified
          credentials. Learning records are retained until removed by the owner
          at your request.
        </p>
        <h2>Assessments and project reviews</h2>
        <p>
          We save module assessment attempts, milestone challenge drafts and
          passes, and the project work you choose to submit. Project submissions
          preserve a copy of your code or repository link, explanation, test
          results and reflection alongside the review criteria. Drafts,
          submitted versions and owner feedback are visible to you and the
          owner. Review decisions create private on-site notifications. These
          learning records are separate from optional analytics and are retained
          until removed by the owner at your request. A repository link may be
          public on its hosting service even though its submission here is
          private.
        </p>
        <h2>XP, streaks and learning preferences</h2>
        <p>
          New checkpoint completions also create reward records containing the
          lesson identifier, XP and completion time. We use them to calculate
          your activity, daily goals and streaks. Your selected timezone and
          encouragement preference are stored with your account. These records
          support learning independently of optional page-visit analytics. The
          owner can view private practice rankings and learner names. No public
          leaderboard is available. Previously completed or imported checkpoints
          do not receive retroactive points.
        </p>
        <h2>Feedback and replies</h2>
        <p>
          When you send feedback, we store your report, its related page, your
          signed-in email and display name so the owner can respond. Your
          conversation is visible to you and the owner. On-site replies create
          private notifications; platform updates are shared with all signed-in
          learners. Read receipts record which updates you have read. These
          service records are separate from optional analytics and are retained
          until the owner removes them at your request. Do not submit passwords
          or sensitive personal information.
        </p>
        <h2>Appearance and update notices</h2>
        <p>
          Your theme and small-notice preference are stored in this browser.
          They do not change your course progress. You can turn off small update
          notices on the Appearance page while keeping access to your Updates
          inbox.
        </p>
        <h2>Nath AI guidance and privacy</h2>
        <p>
          Live AI tutoring is inactive. No external AI provider receives your
          question, code or project information. Sending a guidance request while signed in
          saves your question and the curriculum resources returned, privately
          under your account. Shared attempts are processed only when you select
          the sharing option; they are not retained as a separate code transcript.
          Responses can retain the error feedback or owner feedback you choose
          to include. Do not share passwords or sensitive personal data.
        </p>
        <p>
          Recent conversations are limited to 20 turns per activity and 100 total.
          Turns older than 30 days are hidden and cleaned when you next request
          guidance. You can delete an activity’s saved conversation from its
          tutor panel. A separate metadata ledger retains request identifiers,
          hashed request fingerprints and dates for rate limiting and replay
          protection; it contains no question or code text and is not deleted
          with conversation history. No model charges or token usage are implied
          by guided-resource requests. Owner metrics show aggregate usage, not
          your conversation text.
        </p>
        <h2>Access and changes</h2>
        <p>
          Only the owner can open the analytics and subscriber dashboard. The
          current access policy preserves Free learning while supervised beta
          readiness is reviewed. You can edit your profile or withdraw
          consent at any time. For a data access, export or removal request, email{' '}
          <a href={`mailto:${contacts.support}`}>{contacts.support}</a>. Self-service
          account deletion and full data export are not available. Requests need
          identity verification and manual handling; this page does not promise
          immediate deletion or a recovery capability that has not been tested.
        </p>
        <a href="/profile" className="text-cyan-300 underline">
          Manage my profile and preferences
        </a>
      </article>
    </PageFrame>
  );
}
