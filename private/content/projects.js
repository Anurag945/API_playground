// "Explain your projects": interview prep built from Anurag's portfolio (Central CRM, IT Helpdesk, Genzy Sip).
// Where the portfolio doesn't say how something was built, lessons explain the standard technique and say so.
window.SUBJECTS = window.SUBJECTS || [];
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });
  const CHECK = " <i>(Check this against your real code, and say it in your own words. Interviewers will dig.)</i>";

  window.SUBJECTS.push({
    id: "proj",
    name: "My Projects",
    short: "Projects",
    color: "#a3e635",
    ink: "#17171f",
    runner: "none",
    blurb: "Private: only you can see this. Explain your Central CRM, IT Helpdesk and Genzy Sip like a senior: architecture, decisions, hard parts and follow-ups.",
    chapters: [
      // ------------------------------------------------------------ 1
      {
        id: "proj-1",
        title: "How to present any project",
        tldr: "A strong project answer has a shape: problem → your role → design → hardest part → result (with numbers) → what you'd improve.",
        lesson: [
          ["The 2-minute project pitch", "\"Tell me about a project you're proud of\" comes up in almost every round. Ramble and you lose them; follow a shape and you sound senior.",
`1. Problem    who used it, and what was painful
2. My role    what I owned (solo? which modules?)
3. Design     the main pieces and how a request flows
4. Hard part  one tricky problem, and how I solved it
5. Result     numbers: users, tickets, time saved
6. Next       what I'd improve with more time`],
          ["Numbers make it real", "You have good ones: <b>150+ faculty</b> and a <b>10-person field team</b> on the helpdesk, <b>350+ tickets</b> resolved, <b>4 user roles</b>, <b>2 production systems</b>, a CRM used daily by the sales team, and the <b>\"Choice of CSK\"</b> award from your CEO. Use them.", ""],
          ["Say \"I\", and say \"why\"", "Talk about <i>your</i> decisions: \"I chose a cron job because…\", \"I kept identities in MySQL because…\". Explaining <b>why</b> matters more than having typed every line yourself. It's fine to say you use AI tools to move faster, as long as you can explain every part.", ""],
          ["Prepare for the follow-ups", "After the pitch they dig: \"What would break at 10× users?\", \"How did you secure it?\", \"What was your worst bug?\". The next lessons prepare answers for each of your projects.", ""],
        ],
        visual: {
          type: "boxes",
          title: "Building your helpdesk pitch",
          steps: [
            { rows: [{ label: "Your answer", items: [B("1", "Problem", "An engineering institute needed one place to raise and track IT issues", "new")] }], note: "Start with the <b>problem</b>: who had it, and why it mattered." },
            { rows: [{ label: "Your answer", items: [B("1", "Problem", "one place to raise & track IT issues"), B("2", "My role", "I designed, built and deployed it alone", "new")] }], note: "Then <b>your role</b>, in the first person. \"Solo built and deployed\" is a strong line." },
            { rows: [{ label: "Your answer", items: [B("1", "Problem"), B("2", "My role", "solo"), B("3", "Design", "PHP 8 + MariaDB, 4 roles, SLA engine, cron escalation", "new")] }], note: "The <b>design</b> in one breath: stack, main pieces, and how a ticket flows." },
            { rows: [{ label: "Your answer", items: [B("1", "Problem"), B("2", "My role"), B("3", "Design"), B("4", "Hard part", "SLA deadlines in business hours that never drift", "new")] }], note: "One <b>hard part</b> and how you solved it. This is where you sound like an engineer." },
            { rows: [{ label: "Your answer", items: [B("1", "Problem"), B("2", "My role"), B("3", "Design"), B("4", "Hard part"), B("5", "Result", "350+ tickets, 150+ faculty, 10-person team", "new")] }], note: "The <b>result</b>, with numbers." },
            { rows: [{ label: "Your answer", items: [B("1", "Problem", "", "hit"), B("2", "My role", "", "hit"), B("3", "Design", "", "hit"), B("4", "Hard part", "", "hit"), B("5", "Result", "", "hit"), B("6", "Next", "what you'd improve with more time", "new")] }], note: "Finish with <b>what you'd improve</b>. It shows maturity and invites the follow-up you've prepared for." },
          ],
        },
        understand: [
          { id: "proj-1-p1", kind: "arrange", q: "Put the parts of a project answer in order.", lines: ["The problem, and who had it", "What I personally owned", "The architecture: main pieces and data flow", "The hardest problem, and my fix", "The result, with numbers", "What I'd improve next"], why: "Problem → role → design → hard part → result → next." },
          { id: "proj-1-p2", kind: "predict", q: "Interviewer: \"What was your role on the helpdesk?\" Which answer is strongest?", code: "// pick the best answer", options: ["\"We made a helpdesk in PHP.\"", "\"I designed, built and deployed it end to end, alone: the database, the SLA engine and the GitHub Actions deploy.\"", "\"I worked on some parts of it.\"", "\"The AI wrote most of it.\""], answer: 1, why: "Specific, first person, and it names real pieces you can be questioned on." },
          { id: "proj-1-p3", kind: "match", q: "Which part of your pitch does each question probe?", pairs: [["\"Who used it?\"", "Problem"], ["\"What did YOU build?\"", "My role"], ["\"Walk me through a request\"", "Design"], ["\"Toughest bug?\"", "Hard part"], ["\"Did it work?\"", "Result"], ["\"What would you change?\"", "Next"]] },
        ],
        cards: [
          { q: "Tell me about yourself.", a: "\"I'm a full-stack developer with about two years of experience, mostly React, Node/Express and MongoDB. At CSK Infotech I built core modules of our sales CRM (quotations, automated reminders, SSO-based role access) and received the CEO's 'Choice of CSK' award for it. I also single-handedly built and deployed an IT helpdesk used by 150+ faculty, with a custom SLA engine. I like shipping complete systems, and right now I'm deepening my cloud and system design skills.\"" },
          { q: "Which project are you most proud of, and why?", a: "\"The helpdesk, because I owned everything: design, code, security and deployment, and real people rely on it every day. It has resolved 350+ tickets, and the SLA engine I wrote keeps response times honest.\"" },
          { q: "Did you use AI to build your projects?", a: "\"Yes, as a tool, the way I'd use documentation, to move faster. I make the design decisions, review every change and test it. I can walk you through any part of the code and explain why it's written that way.\"" },
          { q: "What's a mistake you made and learned from?", a: "Pick a real one: a bug that reached production, a slow query, a security gap you found. Say what happened, how you found and fixed it, and what you changed so it can't happen again (a test, a check, a review step)." },
        ],
        quiz: [
          { q: "What should come FIRST in a project answer?", a: ["The tech stack", "The problem and who had it", "The hardest bug"], c: 1, why: "Context first, then how you solved it." },
          { q: "Why mention numbers like \"350+ tickets\"?", a: ["They make the impact concrete", "Interviewers like maths", "To fill time"], c: 0, why: "Numbers prove real usage." },
          { q: "The best way to talk about using AI tools is…", a: ["Hide it", "Say you use them as a tool, and show you understand every part", "Say the AI did everything"], c: 1, why: "Honest, and it shows ownership." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 2
      {
        id: "proj-2",
        title: "Central CRM: the architecture",
        tldr: "React SPA → central auth server (SSO, JWT) → Node/Express API → MySQL for identities and MongoDB for CRM data, plus a cron job that emails about stagnant deals.",
        lesson: [
          ["What it does", "A role-based CRM that runs the company's whole sales lifecycle: leads, pipeline, quotations, cost-sheets and analytics. You built core modules that the sales team uses every day, and they earned you the CEO's award.", ""],
          ["The pieces", "",
`React SPA (React 19, Recharts)   the dashboards people use
Auth server (SSO + JWT)          one login, a signed token
API (Node + Express)             business logic + role checks
MySQL                            identity store (users, roles)
MongoDB                          CRM data (leads, deals, quotes)
node-cron + email                stagnant-deal reminders
Puppeteer                        server-side quotation PDFs`],
          ["Why two databases?", "Your portfolio shows identities in MySQL and CRM data in MongoDB. A common reason: user identities already live in a shared company store used by SSO, while CRM records (deals, quotations, cost-sheets) have flexible, nested shapes that suit documents. The API resolves a user across both." + CHECK, ""],
          ["Questions to expect", "Walk me through what happens when a salesperson logs in and opens the pipeline. How do roles limit what they see? What happens when the token expires? What breaks first at 10× the users?", ""],
        ],
        visual: {
          type: "flow",
          ratio: 0.62,
          nodes: [
            { id: "spa", label: "React SPA", sub: "dashboards", icon: "react", x: 8, y: 50, color: "#22c3e6" },
            { id: "auth", label: "Auth server", sub: "SSO · JWT", icon: "lock", x: 34, y: 16, color: "#ff5d8f" },
            { id: "api", label: "API", sub: "Node · Express", icon: "server", x: 34, y: 84, color: "#2f6bff" },
            { id: "mysql", label: "MySQL", sub: "identity store", icon: "db", x: 63, y: 16, color: "#ff7a1a" },
            { id: "mongo", label: "MongoDB", sub: "CRM data", icon: "db", x: 63, y: 84, color: "#00b37a" },
            { id: "cron", label: "node-cron", sub: "stagnant-deal scan", icon: "gear", x: 91, y: 84, color: "#a3e635" },
            { id: "mail", label: "Email", sub: "notify owner", icon: "file", x: 91, y: 40, color: "#a3e635" },
          ],
          edges: [["spa", "auth"], ["spa", "api"], ["auth", "mysql"], ["api", "auth"], ["api", "mongo"], ["cron", "mongo"], ["cron", "mail"]],
          steps: [
            { from: "spa", to: "auth", label: "login", note: "The salesperson signs in once, at the central auth server (single sign-on)." },
            { from: "auth", to: "mysql", label: "who + role?", note: "The auth server checks the identity store in MySQL: who is this, and what's their role?" },
            { from: "auth", to: "spa", label: "signed JWT", color: "#ff5d8f", note: "It returns a signed JWT. The React app sends it with every API call." },
            { from: "spa", to: "api", label: "GET /deals + JWT", note: "The SPA asks the API for the pipeline, with the token in the Authorization header." },
            { from: "api", to: "auth", label: "verify token", note: "The API verifies the token and resolves the user and their role." },
            { from: "api", to: "mongo", label: "deals for this role", note: "It reads CRM data from MongoDB, <b>filtered by role</b>: a rep sees their deals, a manager the team's." },
            { from: "api", to: "spa", label: "JSON → charts", color: "#00b37a", note: "React renders the pipeline and Recharts dashboards." },
            { from: "cron", to: "mongo", label: "idle 15+ days?", note: "Separately, a node-cron job scans for deals with no activity for 15+ days…" },
            { from: "cron", to: "mail", label: "remind owner", note: "…and emails the owning salesperson, keeping the pipeline clean automatically." },
          ],
        },
        understand: [
          { id: "proj-2-p1", kind: "arrange", q: "Order what happens from login to dashboard.", lines: ["User signs in at the auth server", "Auth server checks MySQL and issues a JWT", "React sends API calls with the token", "API verifies the token and resolves the role", "API queries MongoDB, filtered by role", "React renders the pipeline"], why: "Authenticate → token → verify on every call → role-scoped data → render." },
          { id: "proj-2-p2", kind: "predict", q: "A salesperson's token expires while they're working. What should happen?", code: "GET /api/deals\nAuthorization: Bearer <expired token>", options: ["The API returns the deals anyway", "401, then the app refreshes the token or sends them to log in", "The API deletes the user", "MongoDB returns an error"], answer: 1, why: "Expired means unauthenticated: 401. The client then refreshes or re-logs in." },
          {
            id: "proj-2-p3", kind: "sim", q: "Simulation: defend your CRM design in an interview.",
            steps: [
              { short: "Two DBs", q: "\"Why not keep everything in MongoDB?\"", options: [{ t: "\"Identities are shared with other company apps through SSO and already live in MySQL, so the CRM reads them instead of copying them. CRM records like deals and quotes vary in shape, which suits documents.\"", ok: true, why: "A reason tied to the real situation, showing you understand both databases. (Use your real reason.)" }, { t: "\"Because MongoDB is faster.\"", ok: false, why: "Too vague, and not always true." }] },
              { short: "Roles", q: "\"How do you stop a rep from seeing other reps' deals?\"", options: [{ t: "\"Hide them in the React UI.\"", ok: false, why: "The UI can be bypassed: anyone can call the API directly." }, { t: "\"The API takes the role from the verified token and filters the MongoDB query by owner or team. The UI only shows what the API allows.\"", ok: true, why: "Authorization is enforced on the server." }] },
              { short: "Scaling cron", q: "\"You run 3 API instances. What happens to the stagnant-deal cron job?\"", options: [{ t: "\"Each instance runs it, so people get 3 emails. I'd run the job on one instance, use a lock, or move it to a scheduled worker.\"", ok: true, why: "Spotting duplicate cron runs is a classic scaling insight." }, { t: "\"Nothing changes.\"", ok: false, why: "In-process cron runs in every copy of the app." }] },
              { short: "Speed", q: "\"Dashboards get slow at 10× the deals. What do you do?\"", options: [{ t: "\"Index the fields we filter and sort by (owner, stage, updatedAt), pre-compute aggregates for charts, and cache hot queries.\"", ok: true, why: "Concrete, layered and realistic." }, { t: "\"Buy a bigger server.\"", ok: false, why: "It might help briefly, but it shows no design thinking." }] },
            ],
            finish: "Strong answers: every choice came with a reason and a trade-off.",
            why: "Practise saying these out loud until they feel natural.",
          },
        ],
        cards: [
          { q: "Walk me through your CRM's architecture.", a: "\"A React SPA in front. Users sign in through a central auth server (SSO) that issues a JWT. The Node/Express API verifies the token on every request, resolves the user's role, and reads and writes CRM data in MongoDB, while identities live in MySQL. A node-cron job flags deals idle for 15+ days and emails the owner, and Puppeteer generates quotation PDFs on the server.\"" },
          { q: "How does role-based access work in your CRM?", a: "\"The role comes from the verified token. Middleware blocks routes a role can't use, and queries are scoped: reps get deals where they're the owner, managers get their team's. The dashboards are role-scoped views of the same API.\"" },
          { q: "How would you scale the CRM?", a: "\"Run several stateless API instances behind a load balancer (JWT helps because there's no server session), index the dashboard queries, cache hot aggregates, move cron jobs and PDF generation to background workers fed by a queue, and add monitoring and alerts.\"" },
        ],
        quiz: [
          { q: "Where is a user's role checked so a rep can't see others' deals?", a: ["In React", "In the API, on every request", "In the email"], c: 1, why: "Never trust the client." },
          { q: "What does the auth server give the React app after login?", a: ["The MySQL password", "A signed JWT", "All the deals"], c: 1, why: "The token proves identity on later calls." },
          { q: "What's the risk with node-cron when you run 3 copies of the API?", a: ["None", "The job runs 3 times", "Cron stops working"], c: 1, why: "Every instance schedules it." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 3
      {
        id: "proj-3",
        title: "CRM deep dive: quotations and reminders",
        tldr: "Quotations = price maths + an approval state machine + server-side PDFs. Reminders = a scheduled query that emails owners of stale deals.",
        lesson: [
          ["Quotation & approval engine", "Compare prices from several vendors, work out the final figure with GST, freight and margin, generate a PDF on the server with Puppeteer, and move the quotation through <b>Pending → Approved / Rejected</b>.", ""],
          ["The maths, simply", "An example formula. Your real one may differ, for instance in whether GST applies to freight." + CHECK,
`const base = vendorPrice * qty;
const withMargin = base * (1 + marginPct / 100);
const withFreight = withMargin + freight;
const total = withFreight * (1 + gstPct / 100);
// round money only at the END: Math.round(total * 100) / 100`],
          ["A state machine for approvals", "A quotation may only move along allowed paths. Check the current state on the server before changing it, and record who changed it and when.",
`const ALLOWED = { pending: ["approved", "rejected"], approved: [], rejected: [] };
if (!ALLOWED[quote.status].includes(next)) {
  return res.status(400).json({ error: "That change isn't allowed" });
}`],
          ["Stale-deal reminders with node-cron", "A schedule string says when to run. The job finds open deals with no update for 15 days and emails each owner. (The schedule below is an example.)",
`cron.schedule("0 9 * * *", async () => {          // every day at 09:00
  const cutoff = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000);
  const stale = await Deal.find({ stage: { $nin: ["won", "lost"] }, updatedAt: { $lt: cutoff } });
  for (const deal of stale) await sendReminder(deal.owner, deal);
});`],
          ["Server-side PDFs with Puppeteer", "Puppeteer drives a headless Chrome on the server: load an HTML quotation template and print it to PDF. The output is pixel-perfect, but Chrome is heavy, so reuse one browser instance and don't render dozens at once.", ""],
        ],
        visual: {
          type: "trace",
          code: `const base = 1000 * 10;
const withMargin = base * (1 + 20 / 100);
const withFreight = withMargin + 500;
const total = withFreight * (1 + 18 / 100);
console.log(Math.round(total * 100) / 100);`,
          steps: [
            { line: 1, vars: { base: 10000 }, note: "10 units at ₹1,000 from the cheapest vendor: base ₹10,000." },
            { line: 2, vars: { base: 10000, withMargin: 12000 }, note: "Add a 20% margin: × 1.20 = ₹12,000." },
            { line: 3, vars: { base: 10000, withMargin: 12000, withFreight: 12500 }, note: "Add ₹500 freight." },
            { line: 4, vars: { base: 10000, withMargin: 12000, withFreight: 12500, total: 14750 }, note: "Add 18% GST: × 1.18 = ₹14,750. (Example numbers.)" },
            { line: 5, vars: { base: 10000, withMargin: 12000, withFreight: 12500, total: 14750 }, out: "14750", note: "Round money only at the end. Rounding at every step makes small errors pile up." },
          ],
        },
        understand: [
          { id: "proj-3-p1", kind: "blank", code: 'cron.schedule("[[0]] [[1]] * * *", remindOwners);   // every day at 09:00\ncron.schedule("[[2]] * * * *", escalateTickets);      // every 5 minutes', blanks: [{ options: ["0", "9", "*"], answer: "0" }, { options: ["9", "0", "*"], answer: "9" }, { options: ["*/5", "5", "5/*"], answer: "*/5" }], why: "The fields are minute, hour, day, month, weekday. \"0 9 * * *\" means 09:00 every day; \"*/5\" means every 5 minutes." },
          { id: "proj-3-p2", kind: "bug", code: `app.patch("/quotes/:id/status", async (req, res) => {\n  const quote = await Quote.findById(req.params.id);\n  const next = req.body.status;\n  quote.status = next;\n  await quote.save();\n  res.json(quote);\n});`, line: 4, why: "It accepts ANY change, even approved → pending, and doesn't check who is approving. Validate the transition (and the role) before saving.", fix: `  if (!ALLOWED[quote.status].includes(next)) return res.status(400).json({ error: "Invalid change" });\n  quote.status = next;` },
          { id: "proj-3-p3", kind: "predict", code: "const price = 0.1 + 0.2;\nconsole.log(price === 0.3, Math.round(price * 100) / 100);", options: ["true 0.3", "false 0.3", "false 0.30000000000000004", "true 0.30000000000000004"], answer: 1, why: "Floating-point maths isn't exact (0.1 + 0.2 is 0.30000000000000004). Round money to 2 decimals, or store paise as whole numbers." },
        ],
        cards: [
          { q: "How did you generate quotation PDFs?", a: "\"On the server with Puppeteer: render an HTML template of the quotation in headless Chrome and print it to PDF. It's pixel-accurate. Chrome is heavy, so at higher volume I'd reuse one browser and move generation to a background job.\"" },
          { q: "How do you handle money in JavaScript?", a: "\"Floats aren't exact, so I round only at the end to 2 decimals, or store amounts as integer paise and format them for display. For serious finance I'd use a decimal library.\"" },
          { q: "Why a state machine for approvals?", a: "\"It lists the allowed states and transitions, and the server rejects anything else, so a quote can't jump from Rejected to Approved or skip review. I also log who changed it and when, for audit.\"" },
        ],
        quiz: [
          { q: "\"0 9 * * *\" in cron means…", a: ["every 9 minutes", "every day at 09:00", "9 times a day"], c: 1, why: "minute=0, hour=9, every day." },
          { q: "Where should a quote's status change be validated?", a: ["In React", "On the server", "In the PDF"], c: 1, why: "The client can send anything." },
          { q: "Why reuse one Puppeteer browser?", a: ["Launching Chrome is slow and heavy", "It's required", "For nicer PDFs"], c: 0, why: "Starting Chrome per PDF wastes seconds and memory." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 4
      {
        id: "proj-4",
        title: "Helpdesk: SLA engine and escalation",
        tldr: "Each priority has response and resolution targets in business hours. Deadlines are computed live from timestamps, and a 5-minute job escalates breaches from L1 to L2.",
        lesson: [
          ["What it is", "A production IT helpdesk for an engineering institute: 150+ faculty raise tickets, a 10-person field team resolves them, there are 4 user roles, and it runs under a multi-year maintenance contract. You designed, built and deployed it alone, with PHP 8, MariaDB, Chart.js, GitHub Actions and cPanel.", ""],
          ["What an SLA is", "A <b>Service Level Agreement</b> promises how fast tickets get a <b>response</b> and a <b>resolution</b>, per priority. For example (these are illustrative numbers): High = respond within 1 business hour, resolve within 8.", ""],
          ["Business hours, computed live", "The clock runs only in working hours. Computing deadlines from the ticket's timestamps whenever they're needed, instead of storing a countdown, means they never drift, even after restarts or setting changes. The general idea is below; your real code is in PHP and may differ." + CHECK,
`// add N business hours (Mon–Fri, 09:00–17:00) to a start time
function addBusinessHours(start, hours) {
  let t = new Date(start), left = hours * 60;            // minutes to spend
  while (left > 0) {
    t = new Date(t.getTime() + 60 * 1000);               // step one minute
    const day = t.getDay(), h = t.getHours();
    if (day >= 1 && day <= 5 && h >= 9 && h < 17) left--;
  }
  return t;  // a real engine jumps whole days and skips holidays too
}`],
          ["Auto-escalation", "A cron job runs every 5 minutes, finds tickets that have breached their SLA, escalates them L1 → L2, and writes every event to an audit trail.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "fac", label: "Faculty", icon: "user", x: 8, y: 40, color: "#ffd23f" },
            { id: "tk", label: "Ticket", sub: "priority: High", icon: "file", x: 34, y: 40, color: "#a3e635" },
            { id: "l1", label: "L1 engineer", icon: "user", x: 64, y: 14, color: "#2f6bff" },
            { id: "l2", label: "L2 engineer", icon: "user", x: 64, y: 66, color: "#2f6bff" },
            { id: "cron", label: "Cron", sub: "every 5 min", icon: "gear", x: 90, y: 40, color: "#ff7a1a" },
            { id: "audit", label: "Audit log", icon: "shield", x: 34, y: 88, color: "#ff5d8f" },
          ],
          edges: [["fac", "tk"], ["tk", "l1"], ["tk", "l2"], ["cron", "tk"], ["tk", "audit"]],
          steps: [
            { from: "fac", to: "tk", label: "Projector not working", note: "A faculty member raises a ticket. Priority High sets its SLA targets." },
            { from: "tk", to: "l1", label: "assigned", status: { tk: "respond by 10:00" }, note: "It's assigned to L1. The engine computes the deadline in business hours from the timestamps." },
            { from: "cron", to: "tk", label: "check SLAs", status: { tk: "09:55 · no response" }, note: "Every 5 minutes the job checks open tickets against their deadlines." },
            { bad: ["l1"], status: { tk: "BREACHED 10:00" }, note: "No response by 10:00: the SLA is breached." },
            { from: "tk", to: "l2", label: "escalated", note: "The job escalates it to L2 automatically." },
            { from: "tk", to: "audit", label: "event logged", note: "Every change goes into the audit trail: who, what, when, and the old → new value." },
          ],
        },
        understand: [
          { id: "proj-4-p1", kind: "predict", q: "Business hours are Mon–Fri 09:00–17:00. A ticket needing 4 business hours is opened on Friday at 15:00. When is it due?", code: "// Friday 15:00 + 4 business hours", options: ["Friday 19:00", "Monday 11:00", "Saturday 11:00", "Monday 09:00"], answer: 1, why: "Friday 15:00–17:00 uses 2 hours. The clock stops for the weekend, and the other 2 run Monday 09:00–11:00." },
          { id: "proj-4-p2", kind: "match", q: "Match each SLA term to its meaning.", pairs: [["Response time", "How fast someone first acts on it"], ["Resolution time", "How fast it's fixed"], ["Breach", "A deadline was missed"], ["Escalation", "Move it to a higher level (L1 → L2)"], ["Audit trail", "A permanent record of every change"]] },
          { id: "proj-4-p3", kind: "arrange", q: "Order the escalation job's steps.", lines: ["every 5 minutes:", "  find open tickets past their SLA deadline", "  for each breached ticket:", "    move it from L1 to L2", "    notify the L2 engineer", "    write the change to the audit log"], why: "Find breaches, then for each one: escalate, notify, record." },
        ],
        cards: [
          { q: "Explain your SLA engine.", a: "\"Each priority has response and resolution targets in business hours. I don't store a countdown; I compute deadlines from the ticket's timestamps whenever needed, skipping non-working time. So the numbers never drift, even after restarts or changes to the working hours.\"" },
          { q: "How does auto-escalation work?", a: "\"A cron job runs every 5 minutes, finds tickets that breached their SLA, escalates them from L1 to L2, notifies people, and records each step in an audit log, so escalation happens within minutes of a breach.\"" },
          { q: "What would you change for 500 institutes?", a: "\"Make it multi-tenant (a tenant id on every table), move escalation to a queue-backed scheduler so it can't double-run, holiday calendars per site, real-time updates with WebSockets, full-text search, and horizontal scaling behind a load balancer.\"" },
        ],
        quiz: [
          { q: "Why compute SLA deadlines from timestamps instead of storing a countdown?", a: ["It's faster to type", "It can't drift after restarts or config changes", "Databases can't store numbers"], c: 1, why: "Derived values stay correct." },
          { q: "How often does your escalation job run?", a: ["Every 5 minutes", "Once a day", "Only when a ticket is closed"], c: 0, why: "From your portfolio: a 5-minute cron poll." },
          { q: "What goes in an audit trail?", a: ["Only errors", "Who changed what, when, and the before/after values", "Passwords"], c: 1, why: "Accountability and debugging." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 5
      {
        id: "proj-5",
        title: "Helpdesk: security and deployment",
        tldr: "bcrypt with a transparent MD5 rehash, parameterized SQL, single-use reset tokens, an audit log, and GitHub Actions deploying to cPanel.",
        lesson: [
          ["Password migration: MD5 → bcrypt", "Older systems often store MD5 hashes, which are fast to crack. A <b>transparent rehash</b> upgrades users without forcing a reset: at login, if the stored hash is old MD5 and the password matches, hash it with bcrypt immediately and save it. The general idea (your code is PHP):" + CHECK,
`async function login(user, password) {
  if (user.hash.startsWith("$2")) {                 // already bcrypt
    return bcrypt.compare(password, user.hash);
  }
  if (md5(password) === user.hash) {               // old MD5 hash, and it matches
    user.hash = await bcrypt.hash(password, 12);   // upgrade it right now
    await user.save();
    return true;
  }
  return false;
}`],
          ["Parameterized SQL", "Never build SQL by gluing strings together. Placeholders make input always count as data, never as SQL, which stops SQL injection.",
`// PHP (PDO)
$stmt = $pdo->prepare("SELECT * FROM tickets WHERE id = ?");
$stmt->execute([$id]);`],
          ["Single-use reset tokens", "A reset link carries a long random token that is stored hashed, expires soon, and is deleted once used, so an old or leaked link is useless.", ""],
          ["Audit log", "For sensitive actions, record who changed what and the before/after values. It helps debugging and accountability, and it builds the client's trust.", ""],
          ["GitHub Actions → cPanel", "A push to the main branch runs a workflow that deploys the code to the cPanel host (for example over FTP or SSH). No more manual uploads, and every deploy matches a commit.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "u", label: "User", icon: "user", x: 8, y: 50, color: "#ffd23f" },
            { id: "app", label: "Login (PHP)", icon: "server", x: 36, y: 50, color: "#2f6bff" },
            { id: "db", label: "users table", icon: "db", x: 66, y: 50, color: "#00b37a" },
            { id: "md5", label: "MD5 check", icon: "lock", x: 92, y: 18, color: "#ff3b5c" },
            { id: "bc", label: "bcrypt", icon: "shield", x: 92, y: 82, color: "#a3e635" },
          ],
          edges: [["u", "app"], ["app", "db"], ["app", "md5"], ["app", "bc"]],
          steps: [
            { from: "u", to: "app", label: "password", note: "A user who hasn't logged in since the migration types their password." },
            { from: "app", to: "db", label: "get hash", status: { db: "MD5 hash (old)" }, note: "Their stored hash is still the old MD5 kind." },
            { from: "app", to: "md5", label: "md5(pw) == hash?", note: "Check it the old way. It matches." },
            { from: "app", to: "bc", label: "bcrypt.hash(pw)", note: "We have the real password in hand right now, so hash it with bcrypt…" },
            { from: "app", to: "db", label: "save new hash", status: { db: "bcrypt hash ✓" }, color: "#a3e635", note: "…and save it. The user notices nothing, and the next login uses bcrypt." },
          ],
        },
        understand: [
          { id: "proj-5-p1", kind: "bug", code: `$id = $_GET["id"];\n$sql = "SELECT * FROM tickets WHERE id = " . $id;\n$result = $pdo->query($sql);`, line: 2, why: "Gluing input into SQL allows injection: ?id=1 OR 1=1 returns every ticket. Use a prepared statement.", fix: `$stmt = $pdo->prepare("SELECT * FROM tickets WHERE id = ?");\n$stmt->execute([$id]);` },
          { id: "proj-5-p2", kind: "predict", q: "A user with an old MD5 hash logs in with the right password. What's stored afterwards?", code: "// transparent rehash on login", options: ["Still the MD5 hash", "A new bcrypt hash", "The plain password", "Nothing: they must reset"], answer: 1, why: "The successful login is the one moment you have the real password, so you upgrade the hash then." },
          { id: "proj-5-p3", kind: "match", q: "Match each protection to what it does.", pairs: [["Prepared statements", "Stop SQL injection"], ["bcrypt", "Slow, salted password hashing"], ["Single-use reset token", "Old reset links can't be reused"], ["Audit log", "Who changed what, and when"], ["GitHub Actions", "Deploy automatically on push"]] },
        ],
        cards: [
          { q: "Why is MD5 bad for passwords?", a: "\"It's designed to be fast, so attackers can test billions of guesses a second, and unsalted MD5 can be looked up in precomputed tables. bcrypt is deliberately slow and salted, with an adjustable cost.\"" },
          { q: "How did you migrate users off MD5 without forcing resets?", a: "\"A transparent rehash: at login, if the stored hash is MD5 and the password matches, I immediately re-hash it with bcrypt and save it. Active users move over naturally; inactive accounts can be forced to reset later.\"" },
          { q: "How do you prevent SQL injection?", a: "\"Parameterized queries everywhere, never string concatenation, plus input validation and a database user that only has the permissions the app needs.\"" },
        ],
        quiz: [
          { q: "When can you safely re-hash an MD5 password with bcrypt?", a: ["Any time, in a batch job", "Only when the user logs in successfully", "Never"], c: 1, why: "That's the only time you have the plain password." },
          { q: "What makes a reset token safe?", a: ["Long, random, expiring and single-use", "The user's email", "A 4-digit number that never expires"], c: 0, why: "Unguessable and short-lived." },
          { q: "What does GitHub Actions do in your helpdesk setup?", a: ["Stores tickets", "Deploys to cPanel automatically on push", "Sends SLA emails"], c: 1, why: "CI/CD instead of manual uploads." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 6
      {
        id: "proj-6",
        title: "Genzy Sip: a scroll-driven canvas film",
        tldr: "Scrolling picks a frame number (0–539) and paints that image on a canvas. Frames load in waves, and if one isn't ready the nearest loaded frame is shown.",
        lesson: [
          ["What it is", "A brand site for a pre-biotic mocktail where scrolling scrubs a 540-frame product film. Every frame is painted to a canvas, with no video element, so the motion is locked to the scroll position. Built with React 18, TypeScript, Canvas 2D, GSAP ScrollTrigger and Vite.", ""],
          ["Scroll → frame", "",
`const progress = trigger.progress;               // 0 at the top … 1 at the end
const frame = Math.round(progress * (FRAMES - 1)); // 0 … 539
drawFrame(frame);`],
          ["Loading in waves", "Load 20 frames spread across the timeline first, then every 8th, then every 4th, then the rest. The film can be scrubbed within seconds at coarse detail and sharpens as more frames arrive, with no loading bar holding the page.", ""],
          ["Never a blank frame", "If the exact frame isn't decoded yet, search outward (frame−1, frame+1, frame−2…) for the nearest one that is. Painting never waits for loading.", ""],
          ["Sharp on every screen", "Size the canvas to the device pixel ratio (a retina screen has 2–3 real pixels per CSS pixel) and redraw on resize. Frames mastered at 4K stay crisp.",
`canvas.width = canvas.clientWidth * devicePixelRatio;
canvas.height = canvas.clientHeight * devicePixelRatio;`],
        ],
        visual: {
          type: "boxes",
          title: "16 frames standing in for 540",
          steps: [
            { code: "wave 1: a few frames spread across the timeline", rows: [{ label: "frames", items: Array.from({ length: 16 }, (_, i) => B("f" + i, String(i), "", [0, 5, 10, 15].includes(i) ? "new" : "dim")) }], note: "<b>Wave 1</b>: a handful of frames spread across the whole film. It's already scrubbable, just coarse." },
            { code: "wave 2: fill in more", rows: [{ label: "frames", items: Array.from({ length: 16 }, (_, i) => B("f" + i, String(i), "", [2, 7, 12].includes(i) ? "new" : [0, 5, 10, 15].includes(i) ? "hit" : "dim")) }], note: "<b>Wave 2</b> fills the gaps more finely." },
            { code: "waves 3 and 4: everything else", rows: [{ label: "frames", items: Array.from({ length: 16 }, (_, i) => B("f" + i, String(i), "", [0, 2, 5, 7, 10, 12, 15].includes(i) ? "hit" : "new")) }], note: "<b>Later waves</b> load the rest, and the motion becomes perfectly smooth." },
            { code: "scroll wants frame 6, but it isn't loaded yet", rows: [{ label: "frames", items: Array.from({ length: 16 }, (_, i) => B("f" + i, String(i), i === 6 ? "not ready" : i === 5 ? "nearest ✓" : "", i === 5 ? "hit" : i === 6 ? "dim" : "")) }], result: "draw frame 5", note: "If the exact frame isn't ready, paint the <b>nearest</b> loaded one. The screen is never blank." },
          ],
        },
        understand: [
          { id: "proj-6-p1", kind: "predict", code: "const FRAMES = 540;\nconst progress = 0.5;\nconsole.log(Math.round(progress * (FRAMES - 1)));", options: ["270", "269", "540", "0.5"], answer: 0, why: "0.5 × 539 = 269.5, which rounds to 270." },
          { id: "proj-6-p2", kind: "blank", code: "function nearestLoaded(target: number): number {\n  for (let d = 0; d < FRAMES; d++) {\n    if (loaded[target - d]) return target - [[0]];\n    if (loaded[target + d]) return target [[1]] d;\n  }\n  return 0;\n}", blanks: [{ options: ["d", "1", "target"], answer: "d" }, { options: ["+", "-", "*"], answer: "+" }], why: "Search outward by distance d in both directions, and return the first loaded frame." },
          { id: "proj-6-p3", kind: "match", q: "Match each technique to why you used it.", pairs: [["Canvas instead of <video>", "Frame locked exactly to scroll"], ["Wave loading", "Usable fast, sharper over time"], ["Nearest-frame fallback", "Never a blank frame"], ["devicePixelRatio sizing", "Crisp on retina screens"], ["requestAnimationFrame", "Paint in sync with screen refresh"]] },
        ],
        cards: [
          { q: "Why canvas instead of a video element?", a: "\"Seeking a video is approximate and laggy when you scrub it with scroll. Drawing decoded image frames on a canvas lets me show the exact frame for every scroll position, with no stutter.\"" },
          { q: "How did you make it load fast?", a: "\"Progressive waves: frames spread across the timeline first, then every 8th, every 4th, then the rest, so it's scrubbable in seconds and sharpens as frames arrive. Plus a nearest-loaded-frame fallback, so painting never waits.\"" },
          { q: "What did TypeScript give you here?", a: "\"Types caught mistakes like possibly-undefined frames or wrong shapes before runtime, and made refactoring the renderer safer.\"" },
        ],
        quiz: [
          { q: "What decides which frame is drawn?", a: ["A timer", "The scroll progress", "The video's currentTime"], c: 1, why: "Scroll progress × (frames − 1)." },
          { q: "Why size the canvas by devicePixelRatio?", a: ["To keep it sharp on high-density screens", "To load faster", "It's required by GSAP"], c: 0, why: "Retina screens have more real pixels." },
          { q: "What happens if the needed frame isn't loaded yet?", a: ["Blank screen", "Draw the nearest loaded frame", "Reload the page"], c: 1, why: "Your never-blank fallback." },
        ],
        challenges: [],
      },
    ],
  });
})();
