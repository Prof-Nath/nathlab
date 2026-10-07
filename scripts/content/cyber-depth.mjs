// Authored defensive exercises on entirely fictional systems. The five checks in
// every packet target distinct decisions; no answer is shipped in client metadata.
const packets = [
  {
    data: 'Fictional college: grade sheet editable by anyone with its link; tutor accounts share one password; nightly backup exists but no restore record. The review is limited to this packet and its invented records.',
    concept: 'Inventory the grade sheet and accounts as assets. A public edit link is a weakness; unauthorized alteration is a possible event, not an observed incident. Name integrity as the primary concern, then rank fixes by impact, likelihood and effort. Write down the remaining risk and the person authorized to accept it. Scope is a boundary: a training prompt never gives permission to inspect a real college.',
    demo: 'Record: asset=grade sheet; weakness=public edit; impact=changed marks; control=restrict editors; validation=attempt edit using a fictional learner role; residual risk=an authorized editor can still err. This is a proposed control, not proof a breach happened.',
    questions: [
      ['Which item is an asset?', 'The grade sheet', 'An unauthorized edit', 'Likelihood'],
      ['What is the weakness?', 'The public edit link', 'Integrity itself', 'The risk owner'],
      ['Which property is most directly threatened by changed marks?', 'Integrity', 'Availability only', 'Confidentiality only'],
      ['What can you conclude from the public link alone?', 'Alteration is possible, not proven', 'A breach certainly happened', 'Every backup is corrupt'],
      ['What is within the exercise scope?', 'The supplied fictional records', 'A real school portal', 'Any public IP address'],
    ],
    task: 'Write five risk register entries; for the first two give an owner, priority, proposed control, validation and remaining uncertainty. Explicitly exclude live systems.',
  },
  {
    data: 'Synthetic resources: lessons.csv, audit.log, deploy.sh. Roles: learner reads lessons; reporting service reads lessons and writes its own report; administrator deploys. Current state: reporting service can edit lessons.csv; learners can read audit.log.',
    concept: 'Treat each role and operation as a separate access decision. File read, write and execute permissions are distinct. Least privilege removes capabilities unrelated to a task; giving every service administrator access increases blast radius. Before changing permissions, identify the process identity, owning group and required operation. Avoid indiscriminate chmod changes, which can create a new exposure.',
    demo: 'For reporting service + lessons.csv + write, expected DENY; for reporting service + lessons.csv + read, expected ALLOW. For learner + audit.log + read, expected DENY. Document the intended policy before suggesting a fix.',
    questions: [
      ['Should the reporting service edit lessons.csv?', 'No, it only needs to read it', 'Yes, all processes need write', 'Only if learners can too'],
      ['What does execute permission on deploy.sh permit?', 'Running the file as a program', 'Reading every file', 'Changing the account password'],
      ['Which learner request should be denied?', 'Read audit.log', 'Read public lessons', 'View their own lesson'],
      ['What should you inspect before a permission fix?', 'Process identity and required action', 'Only the filename color', 'Only the screen width'],
      ['Why avoid global writable permissions?', 'They grant unrelated actors write access', 'They encrypt files', 'They make backups automatic'],
    ],
    task: 'Build a role by resource access matrix, correct the two overbroad permissions and give three positive and three negative checks.',
  },
  {
    data: 'Fictional browser journey: DNS lookup academy.example.test -> 192.0.2.10; TCP connection to port 443; TLS handshake; GET /lessons; HTTP 403. Alternate incidents: DNS NXDOMAIN, TCP timeout, HTTP 404.',
    concept: 'A browser journey has stages. DNS resolves a name; TCP connects to an endpoint; TLS protects the connection; HTTP carries the request and response. An NXDOMAIN response points to naming, a timeout to connectivity or service reachability, 403 to refusal, and 404 to a missing resource. Evidence should be collected at the failing layer before guessing. TLS does not establish the trustworthiness of the page content.',
    demo: 'For GET /lessons returning 403, lookup, connection and the application response occurred. Investigate authorization and policy with approved records; changing DNS is unlikely to fix this response.',
    questions: [
      ['Which stage fails with NXDOMAIN?', 'Name resolution', 'Authorization after login', 'Page styling'],
      ['What does an HTTP 403 show?', 'The server refused the request', 'DNS never resolved', 'TLS can never work'],
      ['What does TLS primarily protect here?', 'Data in transit on the connection', 'Truthfulness of page content', 'Availability of backups'],
      ['Which evidence helps a TCP timeout?', 'Connection timing and service status', 'CSS font weight', 'An unrelated password reset'],
      ['What is a 404 response?', 'The requested resource was not found', 'A proven account compromise', 'A DNS failure'],
    ],
    task: 'Draw four stage-specific request traces; for each failure list one observation, two plausible causes and the next authorized diagnostic check.',
  },
  {
    data: 'Fictional API: GET /projects/42 returns learner B’s private project to signed-in learner A. UI hides the link. Reset endpoint accepts a six-digit code with no attempt limit.',
    concept: 'Authentication establishes who the requester is; authorization decides whether that person can access a specific object. A hidden link changes presentation, not the server boundary. Compare the authenticated identity with the project owner for every request. Recovery also needs expiry, attempt limits and revocation. Test both allowed and forbidden cases, and avoid putting secrets or codes in a public log.',
    demo: 'A requests project 42 owned by B: return a denial regardless of URL knowledge. B requests 42: allow if the session and ownership are valid. A password reset must not grant broader permission than normal sign-in.',
    questions: [
      ['What is missing from GET /projects/42?', 'Object-level authorization', 'A brighter button', 'A new page title'],
      ['Does hiding the link secure project 42?', 'No, the server must enforce ownership', 'Yes, the URL is secret', 'Only on mobile'],
      ['Which is authentication?', 'Confirming the caller’s identity', 'Deciding whose project they own', 'Rendering a project card'],
      ['What weakens the reset flow?', 'Unlimited code guesses', 'Expiring codes', 'Revoking old sessions'],
      ['Which negative test matters?', 'A requests B’s project and is denied', 'B views B’s project', 'A changes font size'],
    ],
    task: 'Specify server-side ownership checks, a reset policy, and four tests covering owner, other learner, anonymous caller and expired recovery code.',
  },
  {
    data: 'Synthetic UTC events: 09:01 A login failed; 09:02 A login failed; 09:03 A login succeeded; 09:05 A exported report; 09:07 reporting-service exported the nightly report. No device identity or report size is supplied.',
    concept: 'Sort events by normalized timestamp and preserve source and raw values. Logs are observations, not motives. A failed-then-successful login may reflect a mistyped password or misuse. The service export may be scheduled and unrelated. Record facts, hypotheses and missing evidence separately, then choose a proportionate action. Retain originals rather than editing the log to fit a theory.',
    demo: 'Confirmed: account A succeeded after two failures and exported a report. Unknown: human actor, report contents, normal behavior. A sensible next step is to compare approved session and export records with the owner, not announce a breach.',
    questions: [
      ['What is directly observed?', 'A succeeded and later exported', 'A malicious person stole data', 'All reports were leaked'],
      ['What is missing to judge the export?', 'Report scope and usual pattern', 'A new logo', 'The CSS theme'],
      ['How should sources with different time zones be merged?', 'Normalize their timestamps', 'Sort their displayed strings', 'Drop one source'],
      ['What should happen to raw evidence?', 'Keep an unmodified copy', 'Rewrite it after forming a theory', 'Publish it publicly'],
      ['Which next step is proportionate?', 'Verify session and export context with authorized owners', 'Delete every account', 'Claim a confirmed compromise'],
    ],
    task: 'Create a timestamped timeline, two alternate explanations, three evidence requests and a triage note that clearly separates observations from conclusions.',
  },
  {
    data: 'Fictional mail: “Scholarship expires in 10 minutes; send your password to support@academy-help.example.test.” A second message from a known channel announces office hours without asking for credentials.',
    concept: 'Urgency, unexpected links and requests for credentials are warning signs, but appearance alone is not proof. A display name is not a verified sender. Confirm through a known independent channel; do not use contact details supplied by the suspicious message. Report with enough context for authorized staff, without forwarding secrets or opening attachments in the exercise.',
    demo: 'The scholarship message requests a password. Pause and consult the academy’s known address or support channel. The office-hours note may be ordinary, but check the normal channel if uncertain.',
    questions: [
      ['What is the safest verification route?', 'A previously known academy channel', 'The link in the suspicious mail', 'Replying with a password'],
      ['Which is a strong warning sign?', 'A request for a password', 'Any greeting', 'Any plain-text message'],
      ['What does a display name prove?', 'Nothing about verified origin by itself', 'Sender ownership', 'The link is safe'],
      ['What should a report omit?', 'Passwords and recovery codes', 'Time received', 'The suspicious wording'],
      ['How should an uncertain message be handled?', 'Verify independently before acting', 'Always announce it as a confirmed attack', 'Open every attachment'],
    ],
    task: 'Draft a learner-friendly decision tree and a reporting template for suspicious, uncertain and routine messages; include a safe verification route.',
  },
  {
    data: 'Fictional POST /projects/42/edit: A is signed in, but project 42 belongs to B. Title length is 9000 characters. Text contains <script> as literal input. The endpoint currently trusts a disabled UI button.',
    concept: 'Treat browser input as untrusted. Validate length and shape, authorize the operation against the server-side owner, use bound database parameters and render user text in its appropriate output context. These are different controls. A disabled client button can be bypassed and cannot substitute for server authorization. Tests should assert behavior without aiming payloads at a real target.',
    demo: 'For A editing B’s project, deny before mutation. For B with a valid-length title containing angle brackets, store the text and display it safely as text. For a 9000-character title, return a clear validation error.',
    questions: [
      ['Which control rejects A editing B’s project?', 'Server authorization', 'Only a disabled UI button', 'A SQL index'],
      ['Which control handles an oversized title?', 'Input length validation', 'A color change', 'Password hashing'],
      ['How should supplied values enter SQL?', 'As bound parameters', 'Concatenated into query text', 'Through CSS'],
      ['How should a title containing markup be displayed?', 'As safely encoded text in its context', 'Executed as code', 'Deleted with no explanation'],
      ['What belongs in a negative test?', 'No mutation after wrong-owner request', 'The button is blue', 'A successful edit by B only'],
    ],
    task: 'Write a five-case defensive endpoint test plan with expected status and database effect for valid, anonymous, wrong-owner, oversized and special-character requests.',
  },
  {
    data: 'Synthetic case: 11:00 unusually large export by account A; 11:04 support reports unfamiliar sign-in; 11:08 export job is paused by an authorized operator. Report contents and actor remain unknown.',
    concept: 'Incident handling is a sequence of decisions: prepare, investigate, contain, recover and learn. Preserve relevant evidence with timestamps and custody notes before destructive cleanup. Containment should fit the observed risk and have an authorized decision owner. Recovery requires a validation test, and communication should distinguish confirmed facts from hypotheses.',
    demo: 'Preserve export and sign-in records, ask the owner to validate account activity, and record who approved pausing the job. Do not claim data theft from size alone. Test the restored export policy before resuming.',
    questions: [
      ['What is confirmed at 11:00?', 'An unusually large export was recorded', 'A named attacker acted', 'Every record was stolen'],
      ['Why preserve logs before wiping?', 'Cleanup can destroy evidence', 'Logs are always wrong', 'It improves animation'],
      ['Who should approve impactful containment?', 'An authorized decision owner', 'Any random viewer', 'A leaderboard rank'],
      ['What should precede resuming service?', 'A documented recovery validation', 'Only changing the icon', 'Deleting the timeline'],
      ['What should external communication distinguish?', 'Facts from unresolved hypotheses', 'Only dramatic conclusions', 'Only a single screenshot'],
    ],
    task: 'Write a response record with timeline, evidence custody, decision owner, reversible containment, recovery checks, communications and unresolved questions.',
  },
  {
    data: 'Fictional archive: last backup Monday 23:00; incident Tuesday 15:00; restore starts 15:30 and ends 17:00. Desired RPO=24h and RTO=2h. Restored file count is 98 vs 100 at backup creation.',
    concept: 'Recovery point objective (RPO) is the tolerated data loss measured back from an incident. Recovery time objective (RTO) is the tolerated duration before restoration. A backup’s existence is not a verified restore. Here the backup is 16 hours old, but the missing two files mean the restore cannot be accepted without investigation. Record checks against known good samples and document rollback for hardening changes.',
    demo: 'The 16-hour age fits a 24-hour RPO. A restore ending two hours after incident time meets the stated RTO only at its boundary; the 98/100 file count still fails integrity verification. A clock target does not erase a data-quality failure.',
    questions: [
      ['How old is the backup at incident time?', '16 hours', '2 hours', '40 hours'],
      ['What is the restore duration from incident to end?', '2 hours', '90 minutes', '16 hours'],
      ['Does a fast restore alone prove success?', 'No, two files are missing', 'Yes, RTO is everything', 'Yes, backups exist'],
      ['What does RPO describe?', 'Tolerated data loss window', 'Maximum CPU time', 'Number of user roles'],
      ['What strengthens a restore test?', 'Record counts and sample integrity checks', 'A filename alone', 'Deleting old logs'],
    ],
    task: 'Calculate RPO and RTO outcomes, investigate missing files, design three restore verification checks and plan one hardening change with rollback.',
  },
  {
    data: 'Fictional centre: shared tutor account; public grade edit link; synthetic failures at 09:01–09:03 followed by export; nightly backups with no completed restore test; a learner requests access to tutor records.',
    concept: 'A defensive review ties several layers together without overclaiming. Define authorized scope; rank a small risk register; specify least-privilege access; build a cautious event timeline; select containment triggers; and prove recovery against expected records. Recommendations need an owner, verification method and residual risk. A portfolio should show evidence and uncertainty, not promise absolute safety.',
    demo: 'Prioritize restricted grade editing and unique tutor accounts. Deny learner access to tutor records at the server. Treat the export as an investigation lead rather than a confirmed theft. Schedule a test restore and record file counts.',
    questions: [
      ['Which fix addresses public grade editing?', 'Restrict and verify named editors', 'Change the logo', 'Delete all backups'],
      ['What should the learner’s tutor-record request receive?', 'A server-side denial', 'Access if the link is known', 'Access after hiding the button'],
      ['How should the export be described?', 'An event needing context', 'A proven breach', 'An irrelevant color issue'],
      ['What validates the backup?', 'A restore with integrity checks', 'Only a nightly job success message', 'A new filename'],
      ['What makes a recommendation inspectable?', 'Owner, action, validation and residual risk', 'A slogan', 'A rank without evidence'],
    ],
    task: 'Combine five risks, an access matrix, incident timeline, response decision, backup test and executive summary into one scoped portfolio with explicit uncertainty.',
  },
  {
    title: 'Protect data with cryptography', outcome: 'Distinguish encoding, hashing, encryption and signatures, then design key and password handling.',
    data: 'Synthetic record: password stored as plain text; report encrypted but its key stored beside it; export carries no integrity proof; team calls Base64 “encryption.”',
    concept: 'Encoding represents data in another form and is reversible without a secret. A cryptographic hash helps check integrity; password storage needs a dedicated slow password-hashing scheme and unique salts, not plain SHA-256. Encryption protects confidentiality when keys remain protected. A signature can authenticate a signer and detect alteration when verification keys are trusted. Key storage and recovery are part of the design, not afterthoughts.',
    demo: 'Base64 is not a confidentiality control. Move password verification to a suitable password-hashing service, separate the report key from ciphertext, document key access and rotation, and verify export integrity with an appropriate trusted mechanism.',
    questions: [
      ['Is Base64 encryption?', 'No, it is reversible encoding', 'Yes, it uses a secret key', 'Yes, it verifies a signer'],
      ['What belongs in password storage?', 'A purpose-built salted password hash', 'Plain text', 'Reversible Base64'],
      ['Why separate the report key?', 'Exposure of ciphertext should not reveal its key', 'To change the file extension', 'To speed up CSS'],
      ['What can a verified signature help establish?', 'Origin and integrity under trusted keys', 'Guaranteed availability', 'Password recovery'],
      ['What belongs in key lifecycle planning?', 'Access, rotation and recovery', 'Only a decorative icon', 'A public copy of every secret'],
    ],
    task: 'Create a control mapping for the four flawed statements; add a password migration outline, key custody, rotation and recovery test.',
  },
  {
    title: 'Triage an endpoint alert', outcome: 'Separate alert evidence from malware claims and select a safe investigation path.',
    data: 'Synthetic endpoint: 10:02 file invoice_viewer.exe downloaded; 10:05 process started; 10:06 it opened an outbound connection; 10:08 local scanner flagged it; no sample, hash reputation or user interview is available.',
    concept: 'An alert identifies an observation worth investigating, not a confirmed diagnosis. Record process tree, file provenance, signed status, connection destination and authorized user context from approved telemetry. Preserve evidence before deleting files. If risk warrants containment, use the organization’s approved process and record its impact. Do not execute an unknown sample or submit private files to public services as part of an introductory lab.',
    demo: 'The file, process, connection and scanner flag form a lead. Ask whether the software was expected, preserve relevant logs, and decide with an authorized responder whether to isolate the fictional endpoint. State what remains unknown.',
    questions: [
      ['What does the scanner flag prove?', 'A need for investigation', 'Confirmed malicious intent', 'The user’s identity'],
      ['Which evidence helps connect behavior?', 'Process tree and network record', 'Only wallpaper color', 'A leaderboard score'],
      ['Should the file be executed for this exercise?', 'No, analyze supplied records only', 'Yes, on a personal laptop', 'Yes, on a school server'],
      ['When should containment be recorded?', 'When an authorized decision is made', 'Only after evidence is deleted', 'Whenever a name looks odd'],
      ['What should the report retain?', 'Observations and uncertainty', 'An invented attribution', 'The user’s password'],
    ],
    task: 'Produce a four-event timeline, two possible explanations, evidence requests, decision threshold and safe containment/recovery note.',
  },
  {
    title: 'Prioritize vulnerabilities', outcome: 'Rank exposure and impact alongside vulnerability data, mitigation and verification.',
    data: 'Fictional inventory: public booking server V1 has a listed actively exploited flaw; internal printer P2 has a higher severity score but is isolated; V1 vendor patch is available; P2 patch is pending.',
    concept: 'A severity score is one input, not the full priority. Consider real exposure, exploit evidence, business impact and available remediation. Check vendor guidance and an authoritative exploited-vulnerability catalog rather than assuming every listing applies to every product version. A temporary mitigation needs an owner and expiry. Test functionality after patching and retain a rollback path.',
    demo: 'V1 deserves prompt authorized triage because it is exposed and has active exploitation evidence. Confirm its version and applicability, schedule the vendor fix with rollback and test booking. Track P2 rather than silently ignoring it.',
    questions: [
      ['Which issue needs prompt triage in this packet?', 'Exposed V1 with exploitation evidence', 'P2 solely because its score is higher', 'Neither because patches are optional'],
      ['What must be confirmed before patching?', 'Product/version applicability', 'Logo hue', 'Learner streak'],
      ['Is a mitigation permanent by default?', 'No, set owner and review date', 'Yes, forget the patch', 'Only if it is on paper'],
      ['What follows a patch?', 'Functional and security validation', 'Automatic proof of perfection', 'Deleting the inventory'],
      ['What should a patch plan include?', 'Rollback and responsible owner', 'Only a score', 'Public credentials'],
    ],
    task: 'Create a two-item priority decision record with applicability check, patch or mitigation, owner, rollback and post-change verification.',
  },
  {
    title: 'Cloud responsibility and recovery', outcome: 'Assign cloud controls to the right owner and verify access and restore design.',
    data: 'Fictional cloud storage: provider operates the underlying hardware; team made a grade bucket public; access key is embedded in a repository; backup exists in the same account; no restore performed.',
    concept: 'A cloud provider protects some underlying infrastructure, while customers still configure identities, data permissions and often backup policy. The precise split depends on the service. Remove public data exposure through approved change control, revoke and rotate exposed keys, and examine access records. Backups should address account-wide incidents; a separate protected copy and tested restore reduce dependence on one failure domain.',
    demo: 'The provider’s hardware duty does not make a public bucket safe. Treat the repository key as exposed, rotate it with the owner and verify the old credential no longer works. Test restoring a representative synthetic record.',
    questions: [
      ['Who configured the public bucket in this scenario?', 'The customer team', 'Only the hardware provider', 'No one'],
      ['What should happen to the committed key?', 'Revoke and rotate it', 'Only rename it', 'Copy it into the lesson'],
      ['What does a same-account backup risk?', 'A shared failure or compromise domain', 'Better keyboard focus', 'Automatic validation'],
      ['What establishes backup usefulness?', 'A tested restore', 'A dashboard check mark only', 'A public URL'],
      ['Does responsibility split stay identical for all cloud services?', 'No, verify the service model', 'Yes, always', 'Only by color theme'],
    ],
    task: 'Build a service responsibility table, access remediation record, key rotation validation and separate-copy restore exercise.',
  },
  {
    title: 'Analyze security logs with Python', outcome: 'Parse synthetic events defensively and count unique failures without overstating conclusions.',
    data: 'Synthetic CSV columns: event_id,time_utc,account,outcome\ne1,2026-01-01T10:00:00Z,ada,fail\ne2,2026-01-01T10:01:00Z,ada,fail\ne2,2026-01-01T10:01:00Z,ada,fail\ne3,2026-01-01T10:02:00Z,ada,success\ne4,2026-01-01T10:03:00Z,ben,fail\nbad,row',
    concept: 'Use a CSV parser rather than splitting on commas when fields may be quoted. Validate required columns, timestamps and allowed outcomes; record malformed rows separately. Deduplicate by a stable event ID before aggregation. With the supplied records, ada has two unique failures and ben one; e2 is duplicated and the short row is malformed. Counts alone do not prove malicious activity. Keep input and decision rules auditable.',
    demo: 'For each parsed row, reject missing required fields, then skip event IDs already seen. Increment the failure count only when outcome is fail. Save rejected-row reasons; avoid treating a success as a failure.',
    questions: [
      ['How many unique failures does ada have?', '2', '3', '1'],
      ['Why skip the second e2?', 'It has the same event ID', 'Its account is ada', 'It is a failure'],
      ['How should bad,row be handled?', 'Record as malformed and continue safely', 'Invent missing fields', 'Count as a success'],
      ['Which parser handles quoted CSV fields?', 'A CSV library', 'A naive comma split', 'A CSS selector'],
      ['What do these counts prove?', 'Only the observed failure counts', 'A confirmed attack', 'The user’s location'],
    ],
    task: 'Write pseudocode or Python using csv.DictReader, validation and deduplication; show expected counts and tests for duplicate, malformed and success rows.',
  },
  {
    title: 'Capstone: detect, decide and recover', outcome: 'Combine scoped analysis, control design, response and recovery into portfolio evidence.',
    data: 'Fictional lab, all entities invented. Source A (UTC): e1 09:00 ada fail; e2 09:01 ada fail; e2 09:01 ada fail (duplicate ID); e3 09:02 ada success; e4 09:05 ada export. Source B (UTC+01:00): b1 10:06 bucket public-change; b2 10:10 restore started; b3 11:40 restore ended. V1 public booking server has an applicable exploited flaw. The cloud grade bucket is public. Backup expected 100 records but restore returned 98. No report contents or actor identity are supplied.',
    concept: 'Start with scope and normalized evidence. Deduplicate failure events, translate source B into UTC, and identify the boundaries between observations and hypotheses. Rank the patch and bucket changes using exposure and impact. Response includes a decision owner and reversible containment; recovery must compare records and expected behavior. A final report should connect each recommendation with evidence, test and residual uncertainty.',
    demo: 'Two unique failures precede a success and export, which merits investigation but is not proof of theft. Public exposure warrants authorized remediation. The 98/100 restore fails integrity even if its timing meets RTO. Record both outcomes.',
    questions: [
      ['How many unique failed events precede the success?', '2', '3', '0'],
      ['How should source B times be compared?', 'Convert UTC+01:00 to UTC', 'Compare clock text without zones', 'Discard them'],
      ['Does export after sign-in prove theft?', 'No, it warrants contextual investigation', 'Yes, always', 'Only if the page is dark'],
      ['Is the 98/100 restore acceptable solely because it was fast?', 'No, integrity failed', 'Yes, timing alone decides', 'Yes, if the filename is correct'],
      ['What completes a recommendation?', 'Evidence, owner, validation and residual risk', 'An adjective', 'A screenshot only'],
    ],
    task: 'Submit a scoped portfolio: normalized timeline, deduplicated counts, two alternate hypotheses, ranked risk register, server/cloud actions, response owner, restore checks and executive summary.',
  },
];

const sourceLinks = [
  {title:'NIST Cybersecurity Framework 2.0',url:'https://www.nist.gov/cyberframework'},
  {title:'CISA Known Exploited Vulnerabilities',url:'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'},
  {title:'OWASP Web Security Testing Guide',url:'https://owasp.org/www-project-web-security-testing-guide/'},
];

export function deepenCybersecurity(rows) {
  const cyber = rows.filter(row => row.skillId === 'cybersecurity');
  if (cyber.length !== 10 || packets.length !== 16) throw new Error('Cybersecurity source drift');
  const enriched = packets.map((packet, i) => {
    const base = cyber[i] ?? cyber[9];
    const id = `cybersecurity-workshop-${i+1}`;
    const data = {
      ...base, id, title: packet.title ?? base.title, outcome: packet.outcome ?? base.outcome,
      stage: i < 3 ? 'Foundations' : i < 10 ? 'Applied practice' : 'Defensive specialization',
      minutes: i === 9 || i === 15 ? 90 : 55,
      sections: [base.sections[0], {title:'Work through the evidence',text:packet.concept},
        {title:'Worked decision',text:packet.demo},
        {title:'From decision to evidence',text:`Use the supplied fictional packet only. ${packet.task} Record what you observed, what you inferred, how you checked it and what remains uncertain.`}],
      demonstration:packet.demo,
      walkthrough:[`Read the lab packet and define the authorized scope.`, `Apply the decision rule: ${packet.demo}`, 'Check a counterexample and state what the evidence cannot prove.'],
      guided:['Label each fact and the concept it illustrates.','Recreate the worked decision with the supplied evidence.','Change one fact, predict the effect, and explain why.'],
      independent:packet.task,
      debugging:{prompt:`A report about “${packet.title ?? base.title}” states a conclusion without testing it. How do you repair it?`,explanation:`Return to the supplied evidence, identify unsupported claims and test the decision against a counterexample. ${packet.demo}`},
      hints:['Start with the supplied evidence; do not assume missing facts.','Separate observations from a proposed action and name its owner.','Write a validation check and one remaining limitation.'],
      starter:`Scope: fictional lab packet only\nObservations:\n\nReasoning and alternate explanation:\n\nProposed action and owner:\n\nValidation and limitation:\n`,
      lab:{title:`${packet.title ?? base.title}: defensive case file`,scope:'Entirely fictional, supplied records. No real scanning, exploitation, suspicious file execution or external target.',data:packet.data,tasks:['Identify confirmed facts and unknowns.',packet.task,'Document a counterexample, validation step and residual uncertainty.'],evidence:['Annotated case file','Decision and test record','Scope and limitation statement']},
      checks:packet.questions.map(([prompt,right,wrong1,wrong2])=>({prompt,options:[wrong1,right,wrong2],correct:1,explanation:`${right}. ${packet.demo}`})),
      project:{title:i < 10 ? base.project.title : packet.title,brief:packet.task,rubric:['Uses the supplied evidence and stays within scope','Explains the technical decision accurately','Includes reproducible validation or checks','Separates facts, hypotheses and residual risk']},
      sources:sourceLinks,
    };
    return data;
  });
  return [...rows.filter(row => row.skillId !== 'cybersecurity'),...enriched];
}
