export type Skill = {
  id: string;
  name: string;
  symbol: string;
  intro: string;
  example: string;
  careers: string;
  tools: string;
  difficulty: string;
  journey: string;
  project: string;
  question: string;
  answer: string;
  introduction?: string;
  available?: boolean;
};
export const skills: Skill[] = [
  {
    id: "python",
    name: "Python",
    symbol: "{ }",
    intro:
      "Write instructions that turn repetitive tasks into useful programs.",
    example:
      "A shop can total a day's sales automatically instead of adding every receipt by hand.",
    careers:
      "Automation, backend development and data work; each needs further specialist study.",
    tools: "Python 3, a code editor, a terminal and eventually Git.",
    difficulty: "Beginner friendly. No programming experience required.",
    journey:
      "Start Here plus 25 core modules with written lessons, concept drills and project briefs. Later work moves to your local Python environment. Videos and independent project review are still in preparation.",
    project:
      "A fictional lab admission checker with input validation and boundary tests.",
    question:
      "A program reads prices, adds them and displays a total. Which step is processing?",
    answer:
      "Adding the prices. Reading is input; displaying the result is output.",
    introduction: "python",
    available: true,
  },
  {
    id: "cybersecurity",
    name: "Cybersecurity",
    symbol: "[✓]",
    intro: "Understand risks and protect systems, accounts and information.",
    example:
      "A school's backup helps it recover files after an accident; multi-factor authentication helps protect accounts.",
    careers:
      "Security analyst, security operations and governance roles, with different specialist requirements.",
    tools: "Networking basics, Linux, logs and authorized training labs.",
    difficulty:
      "Beginner introduction. Practical security builds on computer and network fundamentals.",
    journey:
      "Sixteen workshops covering authorized defensive work, systems, networks, identity, logs, incident response, recovery and case-based projects.",
    project: "Investigate a fictional login log and write an incident report.",
    question:
      "Is a backup mainly about preventing every incident, or recovering from one?",
    answer:
      "Recovery. Backups help restore availability after data is lost or damaged.",
    introduction: "cybersecurity",
    available: true,
  },
  {
    id: "web",
    name: "Web Development",
    symbol: "</>",
    intro:
      "Build websites people can read, interact with and use to complete tasks.",
    example:
      "An appointment website combines a page, a booking form and a server that stores reservations.",
    careers: "Frontend, backend and full-stack development.",
    tools: "HTML, CSS, JavaScript, browser developer tools and Git.",
    difficulty:
      "Beginner friendly. Start with a simple page before adding an application.",
    journey:
      "Sixteen workshops covering semantic HTML, responsive CSS, JavaScript, safe DOM rendering, forms, state, testing and practical portfolio, landing-page and application projects.",
    project: "An accessible booking application with a working form.",
    question:
      "Which changes a heading's appearance: its HTML structure or its CSS?",
    answer:
      "CSS controls appearance. HTML gives the heading its meaning and structure.",
    introduction: "web",
    available: true,
  },
  {
    id: "data-analysis",
    name: "Data Analysis",
    symbol: "▥",
    intro:
      "Turn data into useful answers through cleaning, comparison and explanation.",
    example:
      "Compare sales across months, check missing records and explain which products changed.",
    careers: "Data analyst and business intelligence roles.",
    tools: "Spreadsheets, SQL, visualizations and optionally Python.",
    difficulty:
      "Beginner introduction. Basic arithmetic and careful questioning are useful.",
    journey:
      "Questions → spreadsheets → cleaning → SQL → charts → communicating findings. Full path in preparation.",
    project: "A sales report that explains its data quality and limitations.",
    question: "Why check missing values before comparing average sales?",
    answer:
      "Missing records can distort the comparison. First understand what is absent and why.",
  },
  {
    id: "data-science",
    name: "Data Science",
    symbol: "∑",
    intro:
      "Use statistics and programming to investigate data and evaluate predictive models.",
    example:
      "Estimate future demand using past orders, then compare predictions with actual outcomes.",
    careers:
      "Data science and applied modelling, often requiring substantial statistics.",
    tools: "Python, statistics, notebooks and machine learning libraries.",
    difficulty:
      "Start after basic Python and data analysis; build mathematics gradually.",
    journey:
      "Python and statistics → exploration → modelling → evaluation → reproducibility. Full path in preparation.",
    project:
      "A demand prediction experiment with a baseline and held-out evaluation.",
    question: "Why test predictions on data the model did not learn from?",
    answer:
      "To estimate how it handles unfamiliar examples instead of merely remembering training data.",
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    symbol: "✦",
    intro:
      "Explore systems that perform tasks such as prediction, classification and language generation.",
    example:
      "A support assistant drafts a reply, while a person checks its accuracy and suitability.",
    careers:
      "Applied AI development and machine learning; requirements vary by role.",
    tools:
      "Python, data, model APIs, evaluation methods and responsible design.",
    difficulty:
      "Accessible introduction. Building dependable systems requires programming and evaluation.",
    journey:
      "Seventeen workshops covering problem framing, data quality, prediction, evaluation, generative AI, responsible design, Python tools and practical capstones.",
    project:
      "A document question assistant that cites evidence and handles missing answers.",
    question: "Does a confident AI answer prove that it is correct?",
    answer:
      "No. Check evidence and test outputs; fluent text can contain errors.",
    available: true,
  },
  {
    id: "cloud",
    name: "Cloud Computing",
    symbol: "☁",
    intro:
      "Use computing resources delivered over a network, such as servers and storage.",
    example:
      "A small business hosts its application without buying a physical server for its office.",
    careers: "Cloud support, cloud engineering and platform operations.",
    tools:
      "Linux, networking, a cloud provider, access controls and cost monitoring.",
    difficulty: "Begin with networking and operating-system basics.",
    journey:
      "Networking → compute and storage → identity → deployment → monitoring and cost. Full path in preparation.",
    project:
      "Deploy a small application with a budget, permissions and recovery plan.",
    question:
      "Does using a cloud provider remove your responsibility for account permissions?",
    answer:
      "No. You still need to configure access correctly and understand your share of responsibilities.",
  },
  {
    id: "sql",
    name: "SQL",
    symbol: ">_",
    intro:
      "Ask structured questions of data stored in relational database tables.",
    example: "Find all unfulfilled orders by filtering an orders table.",
    careers: "Useful in data analysis, backend development and database work.",
    tools:
      "A relational database such as SQLite or PostgreSQL and a query editor.",
    difficulty: "Beginner friendly. Think in tables, rows and relationships.",
    journey:
      "Tables → SELECT → filters → grouping → joins → safe changes and projects. Full path in preparation.",
    project:
      "An orders database with queries answering practical business questions.",
    question: "What does a filter do to the result of a query?",
    answer:
      "It selects rows that satisfy a condition, such as orders with an unfulfilled status.",
  },
  {
    id: "design",
    name: "UI/UX Design",
    symbol: "◈",
    intro:
      "Understand people's needs and design interfaces they can use successfully.",
    example:
      "Test whether someone can book an appointment without getting lost or misunderstanding a label.",
    careers: "Product design, interface design and user research.",
    tools:
      "Research interviews, sketches, prototypes, accessibility checks and design tools.",
    difficulty:
      "No coding required to begin. Practice observation and clear communication.",
    journey:
      "Sixteen workshops covering research, navigation, flows, wireframes, accessibility, hierarchy, interaction states, critique, responsive prototypes and evidence-led case studies.",
    project: "A booking prototype improved through usability feedback.",
    question:
      "Is an attractive button enough if people cannot tell what it does?",
    answer:
      "No. Clear labels, usable interaction and accessibility matter as well as appearance.",
    introduction: "design",
    available: true,
  },
  {
    id: "gis",
    name: "Geographic Information Systems",
    symbol: "◎",
    intro:
      "Connect information with locations to explore spatial patterns and answer questions.",
    example:
      "Map clinics and travel routes to investigate which communities have poor access.",
    careers: "GIS analysis, mapping and spatial data roles.",
    tools: "QGIS, geographic datasets, coordinate systems and mapping methods.",
    difficulty:
      "Beginner introduction. Coordinate systems and data quality take practice.",
    journey:
      "Maps → spatial data → coordinates → analysis → clear cartography. Full path in preparation.",
    project:
      "A community services map with documented sources and limitations.",
    question: "Can an old map reliably prove that a clinic is still open?",
    answer: "No. Verify the source and date; a mapped feature may be outdated.",
  },
];
export const skillById = (id: string | null | undefined) =>
  skills.find((s) => s.id === id);
export { lessonId } from "./curriculum";
