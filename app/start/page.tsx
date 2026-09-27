import { PageFrame } from "@/app/site-shell";
import { Braces, ShieldCheck, Code2, Palette, ArrowRight } from "lucide-react";
export default function Start() {
  return (
    <PageFrame>
      <div className="mb-9 max-w-3xl">
        <p className="eyebrow">START FROM ZERO</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
          Understand it. Then build it.
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">
          You do not need to know the technical words already. Start with what
          the skill does, connect it to everyday life, and try one small task.
        </p>
      </div>
      <a
        href="/learn?sample=1"
        className="mb-6 inline-block rounded-xl bg-cyan-300 px-5 py-3 font-semibold text-primary-foreground"
      >
        New to coding? Start your first Python lesson →
      </a>
      <nav
        aria-label="Skill introductions"
        className="mb-8 flex flex-wrap gap-3"
      >
        {[
          ["Python", "python"],
          ["Cybersecurity", "cybersecurity"],
          ["Web development", "web"],
          ["UI/UX", "design"],
        ].map(([name, id]) => (
          <a
            key={id}
            href={"#" + id}
            className="rounded-full border border-foreground/15 px-5 py-3 text-sm hover:border-cyan-300"
          >
            {name}
          </a>
        ))}
      </nav>
      <div className="space-y-8">
        <section id="python" className="panel prose-copy scroll-mt-24">
          <Braces className="text-cyan-300" size={30} />
          <p className="eyebrow">PYTHON · BEGIN HERE</p>
          <h2>What is programming?</h2>
          <p>
            Programming means writing instructions that a computer can carry
            out. A program might add up expenses, rename hundreds of files,
            check a form or find a pattern in a log. Python is one language for
            writing those instructions.
          </p>
          <h3>Think about giving directions</h3>
          <p>
            “Go to my house” is not enough if someone does not know the way.
            “Walk to the junction, turn left, then stop at the blue gate” is
            clearer. Computers also need precise steps. A plan for solving a
            problem is called an <b>algorithm</b>. Writing that plan in Python
            turns it into code.
          </p>
          <p>
            A computer follows the instructions you actually wrote. It cannot
            automatically repair your intention. If your rule says “older than
            18,” someone who is exactly 18 will fail it. That is why we test our
            instructions.
          </p>
          <h3>Input → processing → output</h3>
          <p>
            Imagine a shop calculating your bill. The prices and quantities are{" "}
            <b>input</b>. Adding them is <b>processing</b>. The total on the
            receipt is <b>output</b>. Many useful programs follow this pattern.
          </p>
          <pre>
            <code>
              {
                "price = 500\nquantity = 3\ntotal = price * quantity\nprint(total)"
              }
            </code>
          </pre>
          <p>
            The output is <b>1500</b>. price and quantity are names for values.
            The * symbol multiplies them. print() displays the answer. You will
            practise each of these ideas in the lessons.
          </p>
          <h3>How does the computer understand Python?</h3>
          <p>
            You save instructions in a file ending in .py. The Python
            interpreter runs that file. Your editor is where you write; the
            terminal is where you can tell Python which file to run. Python has
            spelling and structure rules called <b>syntax</b>. A missing
            quotation mark can prevent a program from starting. A wrong
            calculation can produce a wrong answer even when the program runs.
          </p>
          <h3>Libraries: reuse a useful ingredient</h3>
          <p>
            Buying prepared food saves you from cooking every ingredient
            yourself. A Python library has a similar benefit: you can reuse code
            someone has already written, such as a tool for reading a
            spreadsheet. More precisely, a library is a collection of reusable
            code, often organised into modules. It becomes part of your program;
            another person is not running the program for you.
          </p>
          <p>
            You still need to understand what the tool accepts, what it returns
            and how to handle mistakes. We will learn imports and libraries
            after the basics. The first drills deliberately use core Python
            only.
          </p>
          <div className="intro-task">
            <b>Your first small task</b>
            <p>
              Write the steps for calculating the total cost of two notebooks.
              Identify the input, calculation and output. Then change the
              example to a price of 700 and a quantity of 2. Predict the answer
              before running it.
            </p>
          </div>
          <p>
            <b>Ready when:</b> you can explain what a program does and tell
            input, processing and output apart.
          </p>
          <a href="/learn" className="intro-link">
            Start Python Module 1 <ArrowRight size={18} />
          </a>
        </section>
        <section id="cybersecurity" className="panel prose-copy scroll-mt-24">
          <ShieldCheck className="text-violet-300" size={30} />
          <p className="eyebrow">CYBERSECURITY · INTRODUCTION</p>
          <h2>What are we protecting?</h2>
          <p>
            Cybersecurity is the work of protecting digital systems, accounts
            and information, and responding when something goes wrong. It
            involves people and processes as well as software. It is much
            broader than trying to break into a computer.
          </p>
          <h3>Think about protecting a home</h3>
          <p>
            A lock controls entry. A visitor record helps you understand who
            came in. A spare key plan helps you recover access. In a digital
            system, access controls, logs and recovery plans do related jobs.
            The analogy helps you start, but a digital attacker can act remotely
            and copy information without removing the original.
          </p>
          <h3>Three questions for every system</h3>
          <ul>
            <li>
              <b>Confidentiality:</b> can only the right people see the
              information?
            </li>
            <li>
              <b>Integrity:</b> can we trust that it has not been improperly
              changed?
            </li>
            <li>
              <b>Availability:</b> can authorised people use it when needed?
            </li>
          </ul>
          <p>
            For a school results portal, keeping marks private protects
            confidentiality. Preventing an unauthorised mark change protects
            integrity. Keeping the portal working during registration protects
            availability.
          </p>
          <h3>A real work scenario</h3>
          <p>
            A staff member reports an unexpected sign-in alert. An analyst
            gathers the relevant logs, checks the time and account activity,
            follows the organisation's response procedure and records the
            findings. An unusual sign-in is a clue to investigate, not automatic
            proof of an attack.
          </p>
          <div className="intro-task">
            <b>Try it without special tools</b>
            <p>
              For a fictional school portal, write one example each of a
              confidentiality, integrity and availability problem. Suggest one
              action that could reduce each risk.
            </p>
          </div>
          <p>
            <b>Learning path:</b> computing basics, networking, Linux and
            Windows, scripting, security principles, then controlled defensive
            labs. Only practise on systems you own or have permission to test.
          </p>
          <p className="text-violet-200">
            This introduction is available now. The full cybersecurity course
            and labs are still being developed.
          </p>
        </section>
        <section id="web" className="panel prose-copy scroll-mt-24">
          <Code2 className="text-amber-300" size={30} />
          <p className="eyebrow">WEB DEVELOPMENT · INTRODUCTION</p>
          <h2>How does a website work?</h2>
          <p>
            Web development means building websites and web applications. A
            browser displays the page and handles interaction. A server can
            receive requests, check permissions, process information and return
            responses. A database stores information the application needs to
            remember.
          </p>
          <h3>Think about a restaurant</h3>
          <p>
            The menu and ordering experience resemble the <b>front end</b>: the
            part you interact with. The kitchen's work resembles the{" "}
            <b>back end</b>: processing the request. The restaurant's stock
            records resemble a database. The parts must agree on what an order
            means, just as a browser and server agree on request formats.
          </p>
          <h3>Three tools for the page</h3>
          <ul>
            <li>
              <b>HTML:</b> gives content structure, such as a heading, link or
              form.
            </li>
            <li>
              <b>CSS:</b> controls presentation, such as spacing, colour and
              layout.
            </li>
            <li>
              <b>JavaScript:</b> adds browser behaviour, such as checking a form
              or opening a menu.
            </li>
          </ul>
          <p>
            Python can power a back end. A real sign-up form needs more than
            attractive boxes: the server must validate the information and save
            it appropriately. Hiding a button in the browser is not a permission
            check.
          </p>
          <div className="intro-task">
            <b>Trace a request</b>
            <p>
              Imagine joining a newsletter. Write down what you do in the
              browser, what the server should check, what the database should
              remember and what confirmation you should see.
            </p>
          </div>
          <p className="text-amber-200">
            The full web-development course is planned. This introduction is
            your starting point.
          </p>
        </section>
        <section id="design" className="panel prose-copy scroll-mt-24">
          <Palette className="text-pink-300" size={30} />
          <p className="eyebrow">UI/UX · INTRODUCTION</p>
          <h2>Make it clear and useful.</h2>
          <p>
            <b>UI</b> means user interface: the buttons, text, forms and other
            controls people use. <b>UX</b> means user experience: how well the
            whole experience helps someone achieve a goal, including whether it
            is understandable, accessible and dependable.
          </p>
          <h3>Think about finding a classroom</h3>
          <p>
            A beautifully printed sign is useful only if its wording and
            position help you find the room. Its appearance is one part of the
            interface. The whole journey, from entering the building to reaching
            the right room, is the experience.
          </p>
          <h3>A real design problem</h3>
          <p>
            A learner taps “Continue” and nothing happens. Changing the button's
            colour does not solve the whole problem. A designer should
            investigate whether the action works, whether something is loading,
            whether an error is explained and whether the learner understands
            what to do next.
          </p>
          <p>
            Good design starts with understanding people's tasks. We sketch a
            possible solution, make a prototype, observe people using it and
            improve it. We also check readable text, keyboard access, contrast
            and small screens. Colour alone should not communicate whether an
            answer passed.
          </p>
          <div className="intro-task">
            <b>Sketch a better experience</b>
            <p>
              On paper, draw a lesson page with a title, explanation, practice
              task and next action. Ask a friend where they would start. Watch
              before explaining your design, then improve anything that confused
              them.
            </p>
          </div>
          <p className="text-pink-200">
            The full UI/UX course is planned. This introduction is available to
            everyone who can access the site.
          </p>
        </section>
      </div>
    </PageFrame>
  );
}
