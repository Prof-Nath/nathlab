export type Lesson = {
  title: string;
  minutes: number;
  objectives: string[];
  intro: string;
  heading: string;
  detail: string;
  code: string;
  points: string[];
  tip: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};
export const lessons: Lesson[] = [
  {
    title: "Variables and values",
    minutes: 18,
    objectives: [
      "Create clear variable names",
      "Understand assignment",
      "Inspect values with print()",
    ],
    intro:
      "A variable is a name that points to a value. Python creates it when you assign a value with the = operator. Assignment stores a value; it does not mean “is equal to” as in mathematics.",
    heading: "Read the example",
    detail:
      "username stores text, failed_attempts stores a whole number, and is_locked stores a Boolean. Python names are case-sensitive, so user and User are different variables.",
    code: [
      'username = "prof_nath"',
      "failed_attempts = 2",
      "is_locked = False",
      "",
      "print(username)",
      "print(failed_attempts)",
    ].join("\n"),
    points: [
      "Names may contain letters, numbers and underscores.",
      "A name cannot begin with a number.",
      "Use descriptive snake_case names such as failed_attempts.",
    ],
    tip: "Choose names that explain the value. x = 3 works, but failed_attempts = 3 is easier to maintain.",
    question:
      "After this runs, what value does attempts contain?\nattempts = 1\nattempts = attempts + 2",
    options: ["1", "2", "3", "An error"],
    correct: 2,
    explanation:
      "The second assignment reads 1, adds 2 and stores the new value 3.",
  },
  {
    title: "Core data types",
    minutes: 22,
    objectives: [
      "Distinguish str, int, float and bool",
      "Use type()",
      "Choose suitable types",
    ],
    intro:
      "A data type tells Python what kind of value it is handling and which operations make sense. The four types you will use constantly are str for text, int for whole numbers, float for decimal numbers and bool for True or False.",
    heading: "Types in a security program",
    detail:
      'Quotation marks change meaning. 443 is an integer, while "443" is a string. Boolean values use capital letters and no quotation marks.',
    code: [
      "port = 443",
      "response_time = 0.82",
      'protocol = "HTTPS"',
      "is_secure = True",
      "",
      "print(type(port))  # <class 'int'>",
    ].join("\n"),
    points: ['str: "admin"', "int: 5", "float: 5.5", "bool: True or False"],
    tip: "Use type(value) when you are unsure which type Python is handling.",
    question: "Which value is a Boolean?",
    options: ['"False"', "false", "False", "0.0"],
    correct: 2,
    explanation:
      "False without quotation marks and with a capital F is a Boolean.",
  },
  {
    title: "Input, output and conversion",
    minutes: 24,
    objectives: [
      "Convert common data types",
      "Understand input()",
      "Recognize conversion errors",
    ],
    intro:
      "Conversion creates a value of another type. The common functions are int(), float(), str() and bool(). This matters because input() always returns text, even when someone types digits.",
    heading: "Convert before calculating",
    detail:
      'Without conversion, adding two strings joins their characters. "20" + "1" gives "201", while 20 + 1 gives 21.',
    code: [
      'age_text = input("Enter your age: ")',
      "age = int(age_text)",
      "next_age = age + 1",
      'print("Next year: " + str(next_age))',
    ].join("\n"),
    points: [
      'int("42") becomes 42',
      'float("3.5") becomes 3.5',
      'str(404) becomes "404"',
      'int("3.5") causes ValueError',
    ],
    tip: "Input can be invalid. The examples below introduce try/except so you can handle failed conversions.",
    question: 'What does int("12") + 3 produce?',
    options: ['"123"', "15", "123", "An error"],
    correct: 1,
    explanation: 'int("12") creates the integer 12, and 12 + 3 equals 15.',
  },
  {
    title: "Operators and comparisons",
    minutes: 25,
    objectives: [
      "Use arithmetic operators",
      "Compare values",
      "Combine Boolean checks",
    ],
    intro:
      "Operators perform work on values. Arithmetic operators calculate. Comparison operators such as ==, !=, >= and < produce True or False. Logical operators combine those results.",
    heading: "Combine access requirements",
    detail:
      "Use and when every requirement must pass, or when at least one may pass, and not to reverse a Boolean. Remember: = assigns, while == compares.",
    code: [
      "age = 20",
      "has_id = True",
      "",
      "adult = age >= 18",
      "allowed = adult and has_id",
      "print(allowed)  # True",
    ].join("\n"),
    points: [
      "and is True only when both sides are True.",
      "or is True when at least one side is True.",
      "not True becomes False.",
    ],
    tip: "Write comparisons so another person can understand the rule without guessing.",
    question:
      "Which expression is True when age is 17 and has_permission is True?",
    options: [
      "age >= 18 and has_permission",
      "age >= 18 or has_permission",
      "not has_permission",
      "age == 18",
    ],
    correct: 1,
    explanation:
      "The right side of or is True, so the complete expression is True.",
  },
  {
    title: "Conditions and decisions",
    minutes: 28,
    objectives: [
      "Write if, elif and else",
      "Indent correctly",
      "Build an access decision",
    ],
    intro:
      "A condition lets a program choose which block to run. Python checks branches from top to bottom and executes the first matching branch. Indentation shows which statements belong to each branch.",
    heading: "A simple access decision",
    detail:
      "This is a teaching example, not a production login system. Real authentication must store passwords securely and verify identity on the server.",
    code: [
      'username = "prof_nath"',
      "failed_attempts = 1",
      "is_active = True",
      "",
      "if failed_attempts >= 3:",
      '    print("Account locked")',
      'elif username == "prof_nath" and is_active:',
      '    print("Access granted")',
      "else:",
      '    print("Access denied")',
    ].join("\n"),
    points: [
      "Put a colon after if, elif and else.",
      "Use four spaces for each indented block.",
      "Only the first matching branch runs.",
    ],
    tip: "An indentation mistake can cause an error or silently change your program’s behaviour.",
    question:
      'If score is 75, which branch prints?\nif score >= 80: print("A")\nelif score >= 60: print("B")\nelse: print("C")',
    options: ["A", "B", "C", "A and B"],
    correct: 1,
    explanation:
      "75 fails the first test but passes score >= 60, so branch B runs.",
  },
  {
    title: "Module project",
    minutes: 35,
    objectives: [
      "Combine input and conversion",
      "Use a compound condition",
      "Test edge cases",
    ],
    intro:
      "Build a command-line access checker for a fictional lab. Accept only ages from 0 to 120. Grant access only when the username is exactly admin and the valid age is at least 18.",
    heading: "Your project brief",
    detail:
      "Use clear names and test more than the successful case. Use the test log and review rubric below to check your implementation.",
    code: [
      'username = input("Username: ")',
      'age_text = input("Age: ")',
      "",
      "# Convert age_text and write your decision below",
    ].join("\n"),
    points: [
      "admin, 20 should grant access.",
      "admin, 16 should deny access.",
      "guest, 25 should deny access.",
      "Do not store or display a real password.",
    ],
    tip: "Use the coding drill below to run the admission checker. Keep your README and independent project work in your own editor.",
    question:
      "After conversion and range validation have succeeded, which condition implements the admission rule?",
    options: [
      'username == "admin" or age >= 18',
      'username == "admin" and age >= 18',
      'username = "admin" and age > 18',
      'username == "admin" and age == 18',
    ],
    correct: 1,
    explanation:
      "Both requirements must be true, so the comparisons are joined with and.",
  },
];
