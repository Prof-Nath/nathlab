import pathGuides from "./path-guides.json";
export type GuidedProject = {level:string;objective:string;prerequisites:string[];environment:string;milestones:{title:string;task:string;hint:string;evidence:string}[];cases:{label:string;input:string;expected:string}[];review:string};
// Additive learning support: existing IDs, prerequisite gates and assessment rubrics are unchanged.
export const projectGuides:Record<string,GuidedProject> = {
  ...pathGuides,
  "python-repetition-2": {
    "level": "Guided beginner project",
    "objective": "Build a fictional expense tracker that counts only valid nonnegative whole-number expenses (including zero), follows the existing sentinel rule and compares spending with the fixed budget of 100.",
    "prerequisites": [
      "Foundations: conversion and conditions",
      "Loops: sentinel, validation, running totals and stopping"
    ],
    "environment": "Use the existing project lesson’s browser drill for its exact checked task. Keep expense_tracker.py and the README locally for the portfolio version; do not enter real financial information.",
    "milestones": [
      {
        "title": "1. Specify the session",
        "task": "Copy the sentinel and exact output contract from the existing drill. Define when an entry is rejected and whether it can change the total.",
        "hint": "Trace a session with no valid entries before writing the loop.",
        "evidence": "A short input/output contract and a prediction for the no-expense session."
      },
      {
        "title": "2. Validate before counting",
        "task": "Convert each input safely; stop on the specified sentinel and accept zero and update totals only for accepted entries.",
        "hint": "A rejected value should leave both accepted count and total unchanged.",
        "evidence": "A trace showing before/after state for invalid, negative and valid entries."
      },
      {
        "title": "3. Reconcile and explain",
        "task": "Compare valid spending with budget 100. Run all six sessions in the brief; record exact expected and observed results.",
        "hint": "An over-budget session is a valid result, not a reason to discard expenses.",
        "evidence": "expense_tracker.py, reproducible six-session test log, README and a bug-fix reflection."
      }
    ],
    "cases": [
      {
        "label": "No expenses",
        "input": "Sentinel as first entry",
        "expected": "Zero accepted expenses; total 0; all budget remains."
      },
      {
        "label": "Validation ordering",
        "input": "Invalid text, negative amount, then 25 and sentinel",
        "expected": "Only 25 contributes to count and spending."
      },
      {
        "label": "Over budget",
        "input": "60, 50, sentinel",
        "expected": "Total 110; overspend 10; neither valid expense is dropped."
      }
    ],
    "review": "Use the existing lesson rubric and its six required sessions, including zero and one expense. A passing browser drill does not replace the README, tests and owner review."
  },
  "python-mappings-5": {
    "level": "Guided data project",
    "objective": "Deliver a fictional inventory report that validates records, preserves input and reconciles accepted and rejected rows.",
    "prerequisites": [
      "Lists and iteration",
      "Dictionary lookup, sets and field validation"
    ],
    "environment": "The existing inventory browser drill receives already validated [name, quantity] pairs and asks for sorted grouped totals. This full portfolio assignment instead validates dictionary records; do not copy one format into the other. Build the report in local Python or the supported core-Python workspace; no real shop records or customer details.",
    "milestones": [
      {
        "title": "1. Define the record contract",
        "task": "Write required name and quantity rules from the existing assignment. Pick and document a low-stock threshold before testing.",
        "hint": "Remember that True passes isinstance(value, int); decide how the assignment excludes booleans.",
        "evidence": "A field contract and a table classifying the supplied cases."
      },
      {
        "title": "2. Separate validation and reporting",
        "task": "Classify every source row, then compute totals and a low-stock list from accepted rows only. Do not mutate the supplied dictionaries.",
        "hint": "Keep rejected reasons and source row positions so no discarded row disappears silently.",
        "evidence": "Source plus before/after input comparison and accepted/rejected reconciliation."
      },
      {
        "title": "3. Prove boundaries",
        "task": "Test empty input, missing names, negative counts, boolean quantities and mixed accepted/rejected rows. Explain duplicate-name handling.",
        "hint": "An empty input still needs a well-defined report. Do not silently merge duplicate names without a documented rule.",
        "evidence": "README, test log with totals, rejection reasons, limitation and assistance disclosure."
      }
    ],
    "cases": [
      {
        "label": "Mixed packet",
        "input": "[{\"name\":\"Cable\",\"quantity\":3},{\"name\":\"Adapter\",\"quantity\":true},{\"quantity\":2}]",
        "expected": "1 accepted, 2 rejected; total valid quantity 3; input unchanged."
      },
      {
        "label": "Empty packet",
        "input": "[]",
        "expected": "0 accepted, 0 rejected, total 0; no crash."
      },
      {
        "label": "Negative quantity",
        "input": "[{\"name\":\"Cable\",\"quantity\":-1}]",
        "expected": "Rejected with reason; no negative contribution to totals."
      }
    ],
    "review": "The assignment rubric is unchanged. Explain validation order and account for every input row; do not claim that a chosen threshold is a universal stock policy."
  },
  "python-files-10": {
    "level": "Guided persistence project",
    "objective": "Build the existing local study journal with add and summary commands, first-run behavior and evidence that old entries survive restart.",
    "prerequisites": [
      "Functions and expected errors",
      "Text paths, encodings, file cleanup and first-run handling"
    ],
    "environment": "Local Python in a dedicated disposable practice folder. The existing browser drill only counts supplied text entries; it does not write a file or prove persistence. The restricted browser drill does not provide general filesystem access. Never run these experiments on existing personal journals.",
    "milestones": [
      {
        "title": "1. Specify a safe format",
        "task": "Define required entry fields and document the existing assignment’s line-format limitation. State how empty and multiline entries are handled.",
        "hint": "A line-based format needs a deliberate newline rule; do not invent an escaping format silently.",
        "evidence": "Format contract, example fictional entries and rejected-input cases."
      },
      {
        "title": "2. Preserve existing entries",
        "task": "Implement add and summary commands, handle a missing file on first use and preserve prior entries when adding a new one.",
        "hint": "Check the file mode. A mode that truncates the journal destroys earlier entries.",
        "evidence": "Before/after fixture files and a transcript of two additions plus summary."
      },
      {
        "title": "3. Restart and fail safely",
        "task": "Restart the program and re-read the summary. In a disposable folder, simulate an unavailable path and record the error and retained evidence.",
        "hint": "Never turn a file error into a success message. Keep a copy before testing failure handling.",
        "evidence": "Restart transcript, expected/actual tests, README, source and limitations/reflection."
      }
    ],
    "cases": [
      {
        "label": "First use",
        "input": "Fresh practice folder, then add Entry A",
        "expected": "File is initialized and the summary includes A once."
      },
      {
        "label": "Second process",
        "input": "Add Entry B in a new process and request summary",
        "expected": "Both A and B remain; earlier content is not truncated."
      },
      {
        "label": "Unavailable path",
        "input": "Practice path whose parent does not exist",
        "expected": "Clear failure, no false saved confirmation and no modification of an unrelated file."
      }
    ],
    "review": "A browser screenshot cannot prove filesystem persistence. Include the restart commands and actual output; use the existing owner review workflow."
  },
  "cybersecurity-workshop-2": {
    "level": "Guided defensive project",
    "objective": "Build the existing fictional access matrix, propose corrections to two overbroad permissions and explain positive and negative authorization checks.",
    "prerequisites": [
      "Assets, risks and permission scope",
      "Computers, files, roles and least privilege"
    ],
    "environment": "Fictional packet only. This is a policy/report exercise; do not change permissions on a real account or machine.",
    "milestones": [
      {
        "title": "1. State the current matrix",
        "task": "Use the workshop’s supplied role/resource facts. Mark observed permissions separately from your proposed least-privilege policy.",
        "hint": "A resource being reachable does not establish that access is authorized.",
        "evidence": "Current/proposed matrix with a source reference for every observed cell."
      },
      {
        "title": "2. Correct the two broad permissions",
        "task": "Explain who needs each action and propose the smallest authorized correction, including its possible impact.",
        "hint": "Separate read from edit and operational need from convenience.",
        "evidence": "Two specific proposed changes, decision owner and residual risk."
      },
      {
        "title": "3. Plan six meaningful checks",
        "task": "Provide three positive and three negative checks with principal, resource, action and expected outcome. Label checks not actually executed.",
        "hint": "Include a different authenticated user, an anonymous request and an expired session in your negative planning.",
        "evidence": "Matrix, six-case test plan, evidence/assumption register and concise handover."
      }
    ],
    "cases": [
      {
        "label": "Allowed role",
        "input": "A role requests its permitted resource/action",
        "expected": "Permit only the explicitly granted operation."
      },
      {
        "label": "Wrong principal",
        "input": "Another authenticated learner requests the same private resource",
        "expected": "Deny without exposing its contents."
      },
      {
        "label": "No identity",
        "input": "Anonymous request to a private resource",
        "expected": "Reject; do not substitute hidden navigation for authorization."
      }
    ],
    "review": "Use the workshop’s original rubric. A proposal is not a deployed control and a test plan is not observed execution; disclose those limits."
  },
  "cybersecurity-workshop-5": {
    "level": "Guided investigation project",
    "objective": "Produce the existing incident triage record: timeline, two alternate explanations, three evidence requests and a carefully bounded conclusion.",
    "prerequisites": [
      "Network stages and identity boundaries",
      "Timestamps, source IDs and the difference between observation and inference"
    ],
    "environment": "Supplied fictional log packet only. No scanning, incident response or access to a real learner account.",
    "milestones": [
      {
        "title": "1. Normalize the evidence",
        "task": "Record timestamp, time zone, source ID and literal observation for each supplied event. Flag missing zones or clock uncertainty.",
        "hint": "Sort only after checking whether timestamps are comparable. Preserve original source text.",
        "evidence": "Timeline with source references and an uncertainty column."
      },
      {
        "title": "2. Compare explanations",
        "task": "Give at least two plausible explanations and list which observations each explains or fails to explain.",
        "hint": "Several failures followed by a success do not alone prove account compromise.",
        "evidence": "Hypothesis matrix distinguishing supporting, conflicting and missing evidence."
      },
      {
        "title": "3. Request the next evidence",
        "task": "Choose three authorized evidence requests and explain what decision each would change. Produce a concise triage handover.",
        "hint": "Ask for the minimum relevant evidence rather than whole private accounts or secrets.",
        "evidence": "Timeline, two hypotheses, three requests, severity rationale and limitations."
      }
    ],
    "cases": [
      {
        "label": "Synthetic observation",
        "input": "09:00Z failures; 09:03Z success from the same fictional account",
        "expected": "Record sequence as fact; identity of the actor and compromise remain unproven."
      },
      {
        "label": "Ambiguous time",
        "input": "A log timestamp has no zone",
        "expected": "State clock uncertainty before asserting ordering across systems."
      },
      {
        "label": "Missing context",
        "input": "Successful sign-in without session/action evidence",
        "expected": "Request authorized follow-up evidence; do not assert data theft."
      }
    ],
    "review": "Review must reward justified uncertainty and source traceability. Do not replace missing evidence with invented log entries or unsupported certainty."
  },
  "cybersecurity-workshop-8": {
    "level": "Guided response project",
    "objective": "Turn the existing incident response brief into an actionable fictional decision record with reversible containment, custody, recovery and communication.",
    "prerequisites": [
      "Evidence-based triage",
      "Access controls, phishing checks and secure application boundaries"
    ],
    "environment": "Tabletop exercise only. Do not disable a service, delete evidence or restore production. Mark all actions as proposed unless actually performed in an approved isolated lab.",
    "milestones": [
      {
        "title": "1. Assign decisions and preserve evidence",
        "task": "Record scope, incident owner, evidence custodian and the source/timestamps that justify escalation.",
        "hint": "A screenshot without provenance does not establish custody; preserve references and who handled the copy.",
        "evidence": "Timeline, custody log template and explicit authority boundaries."
      },
      {
        "title": "2. Choose reversible containment",
        "task": "Compare two containment options, expected benefit, disruption, approval owner and rollback condition.",
        "hint": "Prefer a narrowly scoped reversible action over broad destructive cleanup.",
        "evidence": "Decision table with trigger, owner, verification and rollback for each option."
      },
      {
        "title": "3. Define recovery and communication",
        "task": "Specify isolated recovery checks, monitoring, stakeholder update and unresolved questions. Rehearse one failed-recovery scenario.",
        "hint": "A backup claim is insufficient: what isolated restore and functional checks would demonstrate recovery?",
        "evidence": "Playbook, tabletop result log, handover, residual risks and next evidence requests."
      }
    ],
    "cases": [
      {
        "label": "Proposed containment",
        "input": "Revoke a fictional suspect session",
        "expected": "Named approver, retained evidence, confirmation check and a route for legitimate recovery."
      },
      {
        "label": "Recovery failure",
        "input": "An isolated restore fails its functional check",
        "expected": "Keep release blocked, preserve source evidence and escalate; never claim recovery succeeded."
      },
      {
        "label": "Uncertain impact",
        "input": "No evidence establishes data access",
        "expected": "Communicate confirmed facts and unknowns separately; no invented breach claim."
      }
    ],
    "review": "The original rubric and owner approval remain authoritative. This learning artifact is not a professional incident response service or certificate."
  }
};
