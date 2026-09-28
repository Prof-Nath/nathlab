import type { CodingDrill } from "./curriculum";
export const milestone7 = {
  id: "python-milestone-7",
  moduleId: "python-problem-solving-7",
  title: "Milestone 1: your personal expense tracker",
  brief:
    "Build a terminal expense tracker using Modules 1–7. Let a learner choose their display name, set a budget in whole naira, record expenses, and see totals, category totals and the remaining budget. Store data in memory for this milestone; it resets when the program closes. Separate validation and calculations from input and display. Explain your decisions and show your test results.",
  rubric: [
    "A menu lets the user add an expense, view a summary and exit without losing earlier entries during the session.",
    "Each expense has a nonblank description and category plus a positive whole-naira amount. Blank text, zero, negative and nonnumeric amounts are rejected without changing saved entries.",
    "The budget is a nonnegative whole number; an empty expense list totals zero, overspending produces a negative remaining balance, and repeated expenses are counted separately.",
    "Totals and category totals reconcile with every accepted expense. Category names are stripped and compared case-insensitively; descriptions retain their original meaning.",
    "Small functions return useful values. Calculations do not ask for input or print; a separate menu handles interaction.",
    "The README explains how to run the program, its in-memory limitation, the data structures and any assistance used.",
    "A test log shows expected and actual results for empty data, invalid entries, repeated entries, category normalization, exact budget and overspending; the learner can explain one bug they fixed.",
  ],
  requirements: [
    "Use a list of dictionaries for expenses. Each record contains description, category and amount. Use fictional data.",
    "Use a while loop for the menu and functions for validation, adding an expense, calculating totals and grouping categories. Choose your own function names.",
    "Accept integer text only for money. Allow zero for the budget but require expense amounts greater than zero. Before int conversion, require nonempty text containing only characters from 0123456789. Exception handling is not required yet.",
    "Normalize categories with strip and lower. Keep every accepted expense, including repeated entries. Do not silently remove duplicates.",
    "Show the learner name, budget, amount spent, remaining balance and category totals. An overspent budget must show the negative remaining balance.",
    "Use only core Python taught so far. Files, databases, APIs, classes and external packages are not required at this milestone.",
  ],
  acceptance: [
    [
      "Empty data",
      "Budget 5000, no expenses",
      "Spent 0; remaining 5000; no category totals.",
    ],
    [
      "Normal and mixed case",
      'Budget 5000; add Transport 1200, food 800, and " FOOD " 500',
      "Spent 2500; remaining 2500; transport 1200; food 1300.",
    ],
    [
      "Repeated entry",
      "Add the same food expense of 200 twice",
      "Both entries remain; spent increases by 400.",
    ],
    [
      "Invalid entries",
      'Try a blank description/category, zero, -20, "abc" and "12.5" as amounts',
      "Each invalid entry is rejected; expense list and totals stay unchanged.",
    ],
    [
      "Exact budget",
      "Budget 1000; accepted expenses total 1000",
      "Remaining 0; no overspending.",
    ],
    [
      "Overspending",
      "Budget 1000; accepted expenses total 1200",
      "Remaining -200; the summary explains the overspend.",
    ],
  ],
  skills: [
    ["1–2", "Values, input, decisions and loops"],
    ["3", "Text cleaning and deliberate case rules"],
    ["4–5", "Lists, dictionaries and grouped totals"],
    ["6", "Functions, parameters and return values"],
    ["7", "Planning, independent algorithms and boundary cases"],
  ],
};
const pairs: [string, string, string, boolean][] = [
  ["Reordered letters", "listen", "silent", true],
  ["Different words", "hello", "world", false],
  ["Both empty", "", "", true],
  ["Only one empty", "", "a", false],
  ["Repeated counts differ", "aab", "abb", false],
  ["Case matters", "A", "a", false],
  ["Repeated counts match", "aabb", "baba", true],
  ["Spaces count", "a b", "ab", false],
  ["Punctuation counts", "a!", "!a", true],
  ["Unequal lengths", "ab", "aab", false],
  ["Unicode characters", "éa", "aé", true],
];
export const anagramDrill: CodingDrill = {
  id: "python-milestone-7-anagram-v1",
  title: "Independent challenge: is_anagram(s, t)",
  brief:
    "Write is_anagram(s, t) returning a Boolean. Two strings are anagrams when every character occurs the same number of times in both. Count characters with a for or while loop and dictionaries. Case, spaces and punctuation count exactly as supplied. Empty strings are anagrams of each other. Do not sort, use Counter, or use count() to skip the counting loop. Return the result; do not print it. The checks call your function for you.",
  starter:
    "def is_anagram(s, t):\n    # Plan your approach, then write your solution.\n    pass\n",
  hints: [
    "First explain why a set alone loses important information about repeated characters.",
    "Build a character-frequency dictionary for each string using a loop. Think about what a missing key should start at.",
    "Compare the complete counts. Check empty strings, repeated letters and case differences.",
  ],
  rules: {
    requireLoop: true,
    forbiddenNames: ["sorted", "Counter"],
    forbiddenMethods: ["sort", "count"],
  },
  cases: pairs.map(([label, s, t, expected]) => ({
    label,
    setup: {},
    inputs: [],
    expected: String(expected ? "True" : "False"),
    functionCheck: { name: "is_anagram", args: [s, t], expected },
  })),
};
