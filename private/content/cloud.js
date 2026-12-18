// Cloud & DevOps: cloud basics, Linux (with a practice terminal), Docker, microservices, AWS, Azure, CI/CD.
// No typed coding challenges here: practice is no-typing exercises, simulations and the terminal.
window.SUBJECTS = window.SUBJECTS || [];
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });
  const H = "/home/student";

  const APP_LOG = [
    "2026-12-18 10:00:01 INFO server started on port 4000",
    "2026-12-18 10:01:12 INFO GET /api/students 200",
    "2026-12-18 10:02:30 ERROR database timeout",
    "2026-12-18 10:03:05 INFO GET /api/students 200",
    "2026-12-18 10:04:44 WARN slow request 2300ms",
    "2026-12-18 10:05:10 ERROR database timeout",
    "2026-12-18 10:06:00 INFO POST /api/students 201",
    "2026-12-18 10:07:21 ERROR payment service unreachable",
    "2026-12-18 10:08:02 INFO GET /api/health 200",
    "2026-12-18 10:09:40 INFO GET /api/students 200",
    "2026-12-18 10:10:15 WARN memory 85%",
    "2026-12-18 10:11:59 INFO GET /api/students 200",
  ].join("\n") + "\n";

  window.SUBJECTS.push({
    id: "cloud",
    name: "Cloud & DevOps",
    short: "Cloud",
    color: "#ff7a1a",
    ink: "#17171f",
    runner: "none",
    blurb: "Cloud basics, Linux commands, Docker, microservices, AWS and Azure, and deploy pipelines, with simulations.",
    chapters: [
      // ------------------------------------------------------------ 1
      {
        id: "cloud-1",
        title: "What the cloud really is",
        tldr: "The cloud is renting computers, storage and databases by the minute instead of buying them, and adding more when traffic grows.",
        lesson: [
          ["Renting instead of buying", "AWS, Azure and Google Cloud own huge data centres. You rent what you need (a server, a database, storage) through a website or a command, use it for minutes or years, and pay only for what you used.", ""],
          ["IaaS, PaaS, SaaS: the pizza way", "<b>IaaS</b> (Infrastructure): you rent the kitchen and cook yourself, e.g. a virtual machine (AWS EC2, Azure VM) where you install Node yourself. <b>PaaS</b> (Platform): you bring the recipe and they cook, e.g. upload your code and it runs (Azure App Service, AWS Elastic Beanstalk, Vercel). <b>SaaS</b> (Software): you just eat, e.g. Gmail, Office 365.", ""],
          ["Regions and availability zones", "A <b>region</b> is a geographic area (Mumbai = <code>ap-south-1</code> on AWS, <code>centralindia</code> on Azure). Each region has several <b>availability zones</b>: separate buildings with their own power. Running in two zones means one fire or power cut doesn't take you down.", ""],
          ["Scaling up and out", "<b>Vertical</b> scaling (scale up) means a bigger machine. <b>Horizontal</b> scaling (scale out) means more machines behind a <b>load balancer</b>. Autoscaling adds and removes machines based on load, which only works if your API is stateless.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "users", label: "Users", icon: "user", x: 8, y: 50, color: "#ffd23f" },
            { id: "lb", label: "Load balancer", icon: "split", x: 34, y: 50, color: "#ff7a1a" },
            { id: "s1", label: "Server 1", icon: "server", x: 64, y: 18, color: "#2f6bff" },
            { id: "s2", label: "Server 2", icon: "server", x: 64, y: 50, color: "#2f6bff", from: 3 },
            { id: "s3", label: "Server 3", icon: "server", x: 64, y: 82, color: "#2f6bff", from: 5 },
            { id: "db", label: "Database", icon: "db", x: 92, y: 50, color: "#00b37a" },
          ],
          edges: [["users", "lb"], ["lb", "s1"], ["lb", "s2"], ["lb", "s3"], ["s1", "db"], ["s2", "db"], ["s3", "db"]],
          steps: [
            { from: "users", to: "lb", label: "100 users", note: "Users send requests to one address: the load balancer." },
            { from: "lb", to: "s1", label: "all traffic", status: { s1: "CPU 30%" }, note: "One server handles it easily." },
            { from: "users", to: "lb", label: "5,000 users!", bad: ["s1"], status: { s1: "CPU 97%" }, note: "A sale starts. Traffic jumps and server 1 is overloaded." },
            { glow: ["s2"], status: { s1: "CPU 97%", s2: "new!" }, note: "<b>Autoscaling</b> notices the high CPU and starts an identical second server. That's horizontal scaling." },
            { from: "lb", to: "s2", label: "share", status: { s1: "CPU 55%", s2: "CPU 50%" }, note: "The load balancer splits requests between them." },
            { glow: ["s3"], status: { s1: "CPU 40%", s2: "CPU 38%", s3: "new!" }, note: "Still busy, so a third server starts. When traffic drops, the extras are removed, and you pay only for what you used." },
            { from: "s3", to: "db", label: "same data", note: "All servers share one database, so it doesn't matter which server a user lands on. That's why APIs must be <b>stateless</b>." },
          ],
        },
        understand: [
          { id: "cloud-1-p1", kind: "match", q: "Match each word to its meaning.", pairs: [["IaaS", "Rent a virtual machine (EC2, Azure VM)"], ["PaaS", "Upload code, they run it (App Service)"], ["SaaS", "Use finished software (Gmail)"], ["Region", "A geographic area (Mumbai)"], ["Availability zone", "A separate data centre inside a region"]] },
          { id: "cloud-1-p2", kind: "predict", q: "Your app is slow every evening. Adding more servers behind a load balancer is called…", code: "// 9 PM: 5,000 users, CPU 95%", options: ["vertical scaling", "horizontal scaling", "serverless", "caching"], answer: 1, why: "More machines = horizontal (scale out). A bigger machine = vertical (scale up)." },
          { id: "cloud-1-p3", kind: "blank", code: "Need one bigger machine?        -> [[0]] scaling\nNeed more machines?             -> [[1]] scaling\nPay only when your code runs?   -> [[2]]", blanks: [{ options: ["vertical", "horizontal"], answer: "vertical" }, { options: ["horizontal", "vertical"], answer: "horizontal" }, { options: ["serverless", "IaaS", "SaaS"], answer: "serverless" }], why: "Serverless (AWS Lambda, Azure Functions) bills per run, not per hour." },
        ],
        cards: [
          { q: "What is cloud computing?", a: "Renting computing resources (servers, storage, databases, networking) on demand over the internet and paying for what you use, instead of buying and running your own hardware." },
          { q: "Explain high availability.", a: "Running copies of the app in more than one availability zone behind a load balancer, with health checks, so if one data centre fails the others keep serving users." },
          { q: "Vertical vs horizontal scaling?", a: "Vertical means a bigger machine: simple, but there's a ceiling and usually a restart. Horizontal means more machines behind a load balancer: almost no ceiling, but the app must be stateless (sessions in a database or Redis, files in S3 or Blob Storage)." },
        ],
        quiz: [
          { q: "Azure App Service is an example of…", a: ["IaaS", "PaaS", "SaaS"], c: 1, why: "You bring the code and Azure runs it: Platform as a Service." },
          { q: "What does a load balancer do?", a: ["Stores files", "Spreads requests across servers", "Encrypts the database"], c: 1, why: "It sends each request to a healthy server." },
          { q: "Why must an API be stateless to scale out?", a: ["So any server can handle any request", "It uses less memory", "Browsers require it"], c: 0, why: "Requests from one user may land on different servers." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 2
      {
        id: "cloud-2",
        title: "Linux: files and folders",
        tldr: "Servers run Linux. Ten short commands let you move around, make, copy and delete files. These are worth learning by heart.",
        lesson: [
          ["Why Linux?", "Almost every cloud server (EC2, Azure VMs, Docker containers) runs Linux, and you control it by typing commands over SSH. Interviewers often ask basic commands.", ""],
          ["How a command looks", "<b>command</b>, then <b>options</b> (start with -), then <b>arguments</b> (what to act on).",
`ls -l /var/log
│   │  └─ argument: which folder
│   └──── option: long format
└──────── command: list`],
          ["Paths", "<code>/</code> is the root of everything. <code>~</code> is your home folder. <code>.</code> is here, <code>..</code> is one folder up. A path starting with / is <b>absolute</b>; otherwise it's <b>relative</b> to where you are.", ""],
          ["The 10 you'll use daily", "",
`pwd                 where am I?
ls  /  ls -la       list files (-a hidden, -l details)
cd folder / cd ..   go into / go up
mkdir -p a/b        make folders
touch file.txt      make an empty file
cat file.txt        print a file
echo "hi" > f.txt   write (> replaces, >> adds)
cp a b / cp -r      copy (-r for folders)
mv a b              move or rename
rm file / rm -r     delete (no recycle bin!)`],
        ],
        visual: {
          type: "term",
          steps: [
            { cmd: "pwd", out: "/home/student", note: "<b>pwd</b> = print working directory. You start in your home folder." },
            { cmd: "ls", out: "notes.txt  projects/", note: "<b>ls</b> lists what's here. Folders end with /." },
            { cmd: "cd projects", out: "", note: "<b>cd</b> = change directory. Now we're inside projects." },
            { cmd: "mkdir my-api", out: "", note: "<b>mkdir</b> makes a new folder." },
            { cmd: "touch my-api/server.js", out: "", note: "<b>touch</b> makes an empty file. This path is relative to where we are." },
            { cmd: "ls my-api", out: "server.js", note: "Check that it's there." },
            { cmd: "cd ..", out: "", note: "<b>..</b> means one folder up, so we're back home." },
          ],
        },
        shell: { files: { [`${H}/notes.txt`]: "Linux is fun\n", [`${H}/projects/website/index.html`]: "<h1>Hi</h1>\n" } },
        tasks: [
          { id: "cloud-2-t1", text: "Show which folder you're in.", hint: "print working directory", solution: "pwd", check: (sh) => sh.lastCmd.trim() === "pwd" },
          { id: "cloud-2-t2", text: "List the files here.", hint: "two letters", solution: "ls", check: (sh) => /^ls(\s|$)/.test(sh.lastCmd.trim()) },
          { id: "cloud-2-t3", text: "Go into the <code>projects</code> folder.", hint: "change directory", solution: "cd projects", check: (sh) => sh.cwd === `${H}/projects` },
          { id: "cloud-2-t4", text: "Make a folder called <code>my-api</code>.", hint: "make directory", solution: "mkdir my-api", check: (sh) => sh.isDir(`${H}/projects/my-api`) },
          { id: "cloud-2-t5", text: "Create an empty file <code>server.js</code> inside <code>my-api</code>.", hint: "touch, with the folder in the path", solution: "touch my-api/server.js", check: (sh) => sh.isFile(`${H}/projects/my-api/server.js`) },
          { id: "cloud-2-t6", text: "Write the word <code>Hello</code> into <code>my-api/notes.txt</code> using echo and <code>&gt;</code>.", hint: "echo something > file", solution: "echo Hello > my-api/notes.txt", check: (sh) => (sh.read(`${H}/projects/my-api/notes.txt`) || "").trim() === "Hello" },
          { id: "cloud-2-t7", text: "Copy <code>my-api/notes.txt</code> to <code>my-api/readme.txt</code>.", hint: "cp source destination", solution: "cp my-api/notes.txt my-api/readme.txt", check: (sh) => (sh.read(`${H}/projects/my-api/readme.txt`) || "").trim() === "Hello" },
          { id: "cloud-2-t8", text: "Rename <code>my-api/readme.txt</code> to <code>my-api/README.md</code>.", hint: "mv renames too", solution: "mv my-api/readme.txt my-api/README.md", check: (sh) => sh.isFile(`${H}/projects/my-api/README.md`) && !sh.exists(`${H}/projects/my-api/readme.txt`) },
          { id: "cloud-2-t9", text: "Delete the <code>website</code> folder and everything in it.", hint: "rm needs -r for folders", solution: "rm -r website", check: (sh) => !sh.exists(`${H}/projects/website`) },
          { id: "cloud-2-t10", text: "Go back to your home folder.", hint: "cd with ~ (or just cd)", solution: "cd ~", check: (sh) => sh.cwd === H },
        ],
        understand: [
          { id: "cloud-2-p1", kind: "match", q: "Match each command to what it does.", pairs: [["pwd", "Show the current folder"], ["ls -la", "List everything, with details"], ["cd ..", "Go up one folder"], ["mkdir -p a/b", "Make nested folders"], ["rm -r folder", "Delete a folder and its contents"], ["cat file", "Print a file"]] },
          { id: "cloud-2-p2", kind: "predict", q: "What does the last pwd print?", code: "$ pwd\n/home/student/projects\n$ cd ../notes\n$ pwd", options: ["/home/student/projects/notes", "/home/student/notes", "/notes", "/home/notes"], answer: 1, why: ".. goes up to /home/student, then into notes." },
          { id: "cloud-2-p3", kind: "predict", q: "What does cat print?", code: '$ echo "first" > log.txt\n$ echo "second" > log.txt\n$ cat log.txt', options: ["first", "second", "first, then second", "nothing"], answer: 1, why: "> replaces the file. Use >> to add to the end." },
        ],
        cards: [
          { q: "Absolute vs relative path?", a: "Absolute starts at the root /, like /home/student/app. Relative starts from where you are now, like app/logs or ../config." },
          { q: "How do you see hidden files?", a: "ls -a. Files starting with a dot (.env, .gitignore) are hidden. ls -la also shows permissions, owner and size." },
          { q: "Difference between > and >>?", a: "> writes output to a file and replaces what was there. >> appends to the end. Both create the file if it doesn't exist." },
        ],
        quiz: [
          { q: "Which command shows your current folder?", a: ["ls", "pwd", "cd"], c: 1, why: "pwd = print working directory." },
          { q: "How do you delete a folder that has files in it?", a: ["rm folder", "rmdir folder", "rm -r folder"], c: 2, why: "-r removes it and everything inside. rmdir only removes empty folders." },
          { q: "What does ~ mean?", a: ["the root folder", "your home folder", "the previous folder"], c: 1, why: "~ is short for your home folder, e.g. /home/student." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 3
      {
        id: "cloud-3",
        title: "Linux: logs, permissions, processes",
        tldr: "When a server misbehaves you read logs (tail, grep), fix permissions (chmod) and stop stuck programs (ps, kill).",
        lesson: [
          ["Reading logs", "<code>head</code> shows the start, <code>tail -n 20</code> the last 20 lines, <code>tail -f</code> follows new lines live. <code>grep ERROR file</code> shows only matching lines (<code>-i</code> ignore case, <code>-n</code> line numbers, <code>-c</code> count).", ""],
          ["Pipes", "<code>|</code> sends one command's output into the next. Build answers like Lego.",
`grep ERROR app.log | wc -l          # how many errors?
grep ERROR app.log | tail -n 3      # the last 3 errors
cat access.log | sort | uniq -c     # count repeated lines`],
          ["Permissions", "<code>ls -l</code> shows something like <code>-rwxr-xr--</code>: owner, group, others, each with read (4), write (2), execute (1). Add them up: rwx = 7, r-x = 5, r-- = 4, so that's <b>754</b>. <code>chmod +x deploy.sh</code> makes a script runnable.", ""],
          ["Processes", "<code>ps aux</code> lists running programs with their <b>PID</b> (process id). <code>kill PID</code> asks one to stop; <code>kill -9 PID</code> forces it. <code>top</code> shows live CPU and memory. <code>sudo</code> runs a command as admin.", ""],
          ["Server health in 4 commands", "",
`df -h      # disk space
free -h    # memory
top        # CPU and processes (q to quit)
systemctl status nginx   # is a service running?`],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "ls -l deploy.sh", rows: [{ label: "-rwxr-xr--", items: [B("t", "-", "type: file"), B("u", "rwx", "owner"), B("g", "r-x", "group"), B("o", "r--", "others")] }], note: "Permissions come in three groups: the owner, the owner's group, and everyone else." },
            { code: "owner: rwx", rows: [{ label: "-rwxr-xr--", items: [B("t", "-", "type: file", "dim"), B("u", "rwx", "4 + 2 + 1", "hit"), B("g", "r-x", "group", "dim"), B("o", "r--", "others", "dim")] }], result: "7", note: "Read = 4, write = 2, execute = 1. The owner has all three: 7." },
            { code: "group: r-x", rows: [{ label: "-rwxr-xr--", items: [B("t", "-", "type: file", "dim"), B("u", "rwx", "7"), B("g", "r-x", "4 + 1", "hit"), B("o", "r--", "others", "dim")] }], result: "5", note: "The group can read and execute: 4 + 1 = 5." },
            { code: "others: r--", rows: [{ label: "-rwxr-xr--", items: [B("t", "-", "type: file", "dim"), B("u", "rwx", "7"), B("g", "r-x", "5"), B("o", "r--", "4", "hit")] }], result: "4", note: "Everyone else can only read: 4." },
            { code: "chmod 754 deploy.sh", rows: [{ label: "-rwxr-xr--", items: [B("u", "7", "owner", "hit"), B("g", "5", "group", "hit"), B("o", "4", "others", "hit")] }], result: "754", note: "So these permissions are written as <b>754</b>. Common ones: 755 for scripts and folders, 644 for files, 600 for secrets." },
          ],
        },
        shell: {
          files: {
            [`${H}/app/logs/app.log`]: APP_LOG,
            [`${H}/app/deploy.sh`]: "#!/bin/bash\necho deploying\n",
            [`${H}/app/config.env`]: "PORT=4000\n",
          },
        },
        tasks: [
          { id: "cloud-3-t1", text: "Go into the <code>app</code> folder.", hint: "cd", solution: "cd app", check: (sh) => sh.cwd === `${H}/app` },
          { id: "cloud-3-t2", text: "Show the <b>last 5 lines</b> of <code>logs/app.log</code>.", hint: "tail with -n", solution: "tail -n 5 logs/app.log", check: (sh) => /^tail\b/.test(sh.lastCmd) && sh.lastOut.trim().split("\n").length === 5 && sh.lastOut.includes("10:11:59") },
          { id: "cloud-3-t3", text: "Show only the lines containing <code>ERROR</code>.", hint: "grep WORD file", solution: "grep ERROR logs/app.log", check: (sh) => /grep/.test(sh.lastCmd) && sh.lastOut.trim().split("\n").length === 3 && sh.lastOut.split("\n").filter(Boolean).every((l) => l.includes("ERROR")) },
          { id: "cloud-3-t4", text: "<b>Count</b> the ERROR lines using a pipe into <code>wc -l</code>.", hint: "grep … | wc -l", solution: "grep ERROR logs/app.log | wc -l", check: (sh) => sh.lastCmd.includes("|") && sh.lastOut.trim() === "3" },
          { id: "cloud-3-t5", text: "Save the ERROR lines into a new file <code>errors.txt</code>.", hint: "grep … > file", solution: "grep ERROR logs/app.log > errors.txt", check: (sh) => { const t = sh.read(`${H}/app/errors.txt`) || ""; return t.trim().split("\n").length === 3 && t.includes("payment"); } },
          { id: "cloud-3-t6", text: "Look at the permissions of <code>deploy.sh</code>.", hint: "ls with the long option", solution: "ls -l deploy.sh", check: (sh) => /^ls\s+(-\w*l)/.test(sh.lastCmd.trim()) && sh.lastOut.includes("deploy.sh") },
          { id: "cloud-3-t7", text: "Make <code>deploy.sh</code> executable.", hint: "chmod +x", solution: "chmod +x deploy.sh", check: (sh) => (sh.mode(`${H}/app/deploy.sh`) || "")[2] === "x" },
          { id: "cloud-3-t8", text: "List the running processes.", hint: "process status", solution: "ps", check: (sh) => /^(sudo\s+)?ps\b/.test(sh.lastCmd.trim()) },
          { id: "cloud-3-t9", text: "The <code>node server.js</code> process is stuck. Stop it using its PID.", hint: "kill followed by the number in the PID column", solution: "kill 1201", check: (sh) => !sh.procs.some((p) => /node/.test(p.cmd)) },
          { id: "cloud-3-t10", text: "Find every file ending in <code>.log</code> under your home folder.", hint: 'find ~ -name "*.log"', solution: 'find ~ -name "*.log"', check: (sh) => /^find\b/.test(sh.lastCmd) && sh.lastOut.includes("app.log") },
        ],
        understand: [
          { id: "cloud-3-p1", kind: "predict", q: "app.log has 40 lines, and 6 of them contain ERROR. What prints?", code: "$ cat app.log | grep ERROR | wc -l", options: ["40", "6", "ERROR", "34"], answer: 1, why: "cat sends all 40 lines, grep keeps 6, and wc -l counts them." },
          { id: "cloud-3-p2", kind: "match", q: "Match each permission number to its meaning.", pairs: [["7", "rwx: read, write, run"], ["6", "rw-: read and write"], ["5", "r-x: read and run"], ["4", "r--: read only"], ["755", "owner everything, others read + run"], ["600", "only the owner can read and write"]] },
          { id: "cloud-3-p3", kind: "blank", code: '$ tail [[0]] 20 server.log         # the last 20 lines\n$ grep [[1]] "error" server.log    # ignore upper/lower case\n$ ps aux | grep node               # find the node process\n$ [[2]] 4821                       # stop process 4821', blanks: [{ options: ["-n", "-l", "-r"], answer: "-n" }, { options: ["-i", "-v", "-c"], answer: "-i" }, { options: ["kill", "stop", "rm"], answer: "kill" }], why: "-n sets how many lines, -i ignores case, and kill stops a process by its PID." },
        ],
        cards: [
          { q: "How do you find out why a server is failing on Linux?", a: "Check the service (systemctl status app), read the logs (tail -f, or journalctl -u app), search them with grep, then check disk (df -h), memory (free -h) and CPU and processes (top or ps)." },
          { q: "Explain chmod 755.", a: "The owner gets 7 (read, write, execute), and the group and others get 5 (read, execute). It's typical for scripts and folders. Normal files usually get 644, secrets 600." },
          { q: "What does a pipe (|) do?", a: "It sends the output of one command into the next, for example grep ERROR app.log | wc -l to count errors. Small tools combine into powerful one-liners." },
        ],
        quiz: [
          { q: "Which command shows the last lines of a file?", a: ["head", "tail", "cat"], c: 1, why: "tail = the end of the file, and tail -f follows it live." },
          { q: "What does | do?", a: ["Saves output to a file", "Sends output into the next command", "Runs in the background"], c: 1, why: "> saves to a file; | feeds the next command." },
          { q: "chmod 644 means the owner can…", a: ["read and write", "only read", "read, write and run"], c: 0, why: "6 = 4 + 2 = read + write." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 4
      {
        id: "cloud-4",
        title: "Docker and containers",
        tldr: "Docker packs your app plus everything it needs into an image, so it runs exactly the same on your laptop, AWS or Azure.",
        lesson: [
          ["\"It works on my machine\"", "Your API needs Node 22, some npm packages and some settings. A server might have Node 18. Docker fixes this by shipping the app <b>together with</b> its runtime.", ""],
          ["Image vs container", "An <b>image</b> is a frozen package (like a class, or a recipe). A <b>container</b> is a running copy of an image (like an object, or a cake). One image can run as many containers.", ""],
          ["A Dockerfile for a Node API", "",
`FROM node:22-alpine          # start from a small Linux with Node
WORKDIR /app                 # work inside /app
COPY package*.json ./        # copy the dependency list first (for caching)
RUN npm install              # install packages
COPY . .                     # then copy your code
CMD ["node", "server.js"]    # what to run when the container starts`],
          ["Everyday commands", "",
`docker build -t my-api .          # build an image called my-api
docker run -p 8080:4000 my-api    # run it: laptop port 8080 -> container port 4000
docker ps                         # list running containers
docker logs <id>                  # see its output
docker stop <id>                  # stop it`],
          ["Where images live", "Images are pushed to a <b>registry</b>: Docker Hub, AWS ECR or Azure ACR. Servers pull from there. <b>docker compose</b> runs several containers together (API + MongoDB), and <b>Kubernetes</b> (EKS, AKS) runs hundreds across many machines.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "df", label: "Dockerfile", sub: "the recipe", icon: "file", x: 9, y: 50, color: "#ffd23f" },
            { id: "img", label: "Image", sub: "my-api:1.0", icon: "box", x: 34, y: 50, color: "#2f6bff" },
            { id: "reg", label: "Registry", sub: "ECR / ACR / Hub", icon: "cloud", x: 60, y: 50, color: "#ff7a1a" },
            { id: "c1", label: "Container 1", sub: "AWS", icon: "server", x: 89, y: 22, color: "#00b37a" },
            { id: "c2", label: "Container 2", sub: "Azure", icon: "server", x: 89, y: 78, color: "#00b37a", from: 4 },
          ],
          edges: [["df", "img"], ["img", "reg"], ["reg", "c1"], ["reg", "c2"]],
          steps: [
            { glow: ["df"], note: "A <b>Dockerfile</b> is the recipe: a base image, copy the code, install, and a start command." },
            { from: "df", to: "img", label: "docker build", note: "<code>docker build</code> follows the recipe and makes an <b>image</b>: your app plus Node plus its libraries, frozen." },
            { from: "img", to: "reg", label: "docker push", note: "Push the image to a registry so any server can download it." },
            { from: "reg", to: "c1", label: "docker run", note: "A server pulls it and runs it. A running image is a <b>container</b>." },
            { from: "reg", to: "c2", label: "same image", note: "Another cloud, the same image, identical behaviour. \"Works on my machine\" becomes \"works everywhere\"." },
          ],
        },
        understand: [
          { id: "cloud-4-p1", kind: "arrange", q: "Put the Dockerfile in the best order.", lines: ["FROM node:22-alpine", "WORKDIR /app", "COPY package*.json ./", "RUN npm install", "COPY . .", 'CMD ["node", "server.js"]'], why: "Copying package.json and installing BEFORE copying the code means Docker can reuse the slow npm install step when only your code changed." },
          { id: "cloud-4-p2", kind: "match", q: "Match each Docker word to its meaning.", pairs: [["Image", "A frozen package: code + runtime + libraries"], ["Container", "A running copy of an image"], ["Dockerfile", "The recipe that builds an image"], ["Registry", "Where images are stored (ECR, ACR, Hub)"], ["docker compose", "Runs several containers together"]] },
          { id: "cloud-4-p3", kind: "predict", q: "Your app listens on port 4000 inside the container. Which URL works on your laptop?", code: "$ docker run -p 8080:4000 my-api", options: ["localhost:4000", "localhost:8080", "localhost:80", "my-api:4000"], answer: 1, why: "-p HOST:CONTAINER maps laptop port 8080 to container port 4000." },
        ],
        cards: [
          { q: "Image vs container?", a: "An image is a read-only template, like a class. A container is a running instance of it, like an object. You can run many containers from one image." },
          { q: "Container vs virtual machine?", a: "A VM includes a whole guest operating system and is heavy (GBs, minutes to boot). Containers share the host's kernel and package only the app and its libraries, so they're light (MBs) and start in seconds." },
          { q: "Why copy package.json before the code in a Dockerfile?", a: "Docker caches each step (layer). If only the code changed, the npm install layer is reused, which makes builds much faster." },
        ],
        quiz: [
          { q: "Which command builds an image?", a: ["docker run", "docker build", "docker ps"], c: 1, why: "build makes the image; run starts a container from it." },
          { q: "Which command lists running containers?", a: ["docker ps", "docker images", "docker logs"], c: 0, why: "ps = process status, like in Linux." },
          { q: "What is Kubernetes for?", a: ["Writing Dockerfiles", "Running and scaling many containers across machines", "Storing images"], c: 1, why: "It schedules, heals and scales containers (EKS on AWS, AKS on Azure)." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 5
      {
        id: "cloud-5",
        title: "Microservices",
        tldr: "Microservices split one big app into small services, each owning one job and its own data, talking over APIs and queues.",
        lesson: [
          ["Monolith first", "A <b>monolith</b> is one codebase and one deployment, like the Express app in this course. It's simple and fast to build. Problems come with size: one bug can take everything down, deploys are slow and risky, and you must scale the whole thing.", ""],
          ["Microservices", "Split by <b>business capability</b>: Users, Orders, Payments, Email. Each service has its own code, its own database (<b>database per service</b>), and is deployed and scaled on its own.", ""],
          ["How they talk", "<b>Synchronous</b>: REST or gRPC when you need an answer now (Orders asks Payments to charge). <b>Asynchronous</b>: events on a queue or broker (Kafka, RabbitMQ, AWS SQS/SNS, Azure Service Bus) when you don't (\"OrderPlaced\" → Email sends a receipt later).", ""],
          ["The supporting cast", "An <b>API gateway</b> is the single front door (auth, routing, rate limits). <b>Service discovery</b> finds where services run. <b>Circuit breakers</b> and retries stop one failing service from dragging others down. <b>Observability</b> means logs, metrics and distributed tracing.", ""],
          ["When not to", "Microservices add network failures, distributed data and a lot of DevOps work. A small team should start with a well-organised monolith and split out pieces only when there's a clear reason.", ""],
        ],
        visual: {
          type: "flow",
          ratio: 0.6,
          nodes: [
            { id: "client", label: "App", icon: "browser", x: 7, y: 50, color: "#ffd23f" },
            { id: "gw", label: "API gateway", icon: "shield", x: 27, y: 50, color: "#ff7a1a" },
            { id: "users", label: "Users", sub: "own DB", icon: "user", x: 52, y: 14, color: "#2f6bff" },
            { id: "orders", label: "Orders", sub: "own DB", icon: "box", x: 52, y: 50, color: "#2f6bff" },
            { id: "pay", label: "Payments", sub: "own DB", icon: "lock", x: 52, y: 86, color: "#2f6bff" },
            { id: "queue", label: "Queue", icon: "queue", x: 75, y: 50, color: "#ff5d8f" },
            { id: "email", label: "Email", icon: "file", x: 94, y: 50, color: "#00b37a" },
          ],
          edges: [["client", "gw"], ["gw", "users"], ["gw", "orders"], ["orders", "pay"], ["orders", "queue"], ["queue", "email"]],
          steps: [
            { from: "client", to: "gw", label: "POST /orders", note: "The app calls ONE entry point: the <b>API gateway</b>, which handles auth, rate limits and routing." },
            { from: "gw", to: "users", label: "who is this?", note: "The gateway checks the token with the Users service." },
            { from: "gw", to: "orders", label: "create order", note: "Then it routes the request to the Orders service, which owns the orders database." },
            { from: "orders", to: "pay", label: "charge ₹499", note: "Orders calls Payments directly (<b>synchronous</b>) because it needs the answer now." },
            { bad: ["pay"], status: { pay: "down!" }, note: "What if Payments is down? A <b>circuit breaker</b> makes Orders fail fast with a friendly error instead of hanging. Users and the rest keep working." },
            { from: "orders", to: "queue", label: "OrderPlaced", status: { pay: "back up ✓" }, note: "The payment succeeds. Orders publishes an <b>event</b> to a queue and doesn't wait." },
            { from: "queue", to: "email", label: "deliver", note: "Email picks it up when it's ready (<b>asynchronous</b>). If email is slow, checkout isn't." },
          ],
        },
        understand: [
          { id: "cloud-5-p1", kind: "match", q: "Match each pattern to its job.", pairs: [["API gateway", "One front door: auth, routing, rate limits"], ["Message queue", "Services talk without waiting"], ["Database per service", "Each service owns its own data"], ["Circuit breaker", "Stop calling a failing service for a while"], ["Service discovery", "Find where a service is running"], ["Distributed tracing", "Follow one request across services"]] },
          {
            id: "cloud-5-p2", kind: "sim", q: "Simulation: split a monolith the safe way.",
            steps: [
              { short: "Where to start", q: "Your MERN monolith takes 40 minutes to deploy, and a bug in PDF invoices took the whole site down. What's the first good move?", options: [{ t: "Rewrite everything as 20 microservices this month", ok: false, why: "Big-bang rewrites usually fail. Split gradually." }, { t: "Pull the invoice feature out as its own service first", ok: true, why: "Start with one well-separated, risky part. This is called the strangler pattern." }, { t: "Buy a bigger server", ok: false, why: "That doesn't fix the coupling or the risky deploys." }] },
              { short: "Data", q: "The new Invoice service needs order details. How should it get them?", options: [{ t: "Read the Orders database directly", ok: false, why: "A shared database couples the services again, so one schema change breaks both." }, { t: "Call the Orders API, or listen for OrderPlaced events", ok: true, why: "Each service owns its data; others go through its API or its events." }] },
              { short: "Talking", q: "Making the PDF and emailing it takes 10 seconds. Should checkout wait?", options: [{ t: "Yes, call it synchronously", ok: false, why: "Checkout would be slow, and it would fail whenever email fails." }, { t: "No: publish an event to a queue", ok: true, why: "Asynchronous messaging keeps checkout fast and resilient." }] },
              { short: "Watching", q: "A request is slow somewhere among 5 services. What finds the slow one?", options: [{ t: "console.log in every service", ok: false, why: "Hard to connect the logs from different services." }, { t: "Distributed tracing with a correlation ID", ok: true, why: "OpenTelemetry, AWS X-Ray or Azure Application Insights follow one request through every service." }] },
            ],
            finish: "You split the monolith the safe way: one service at a time, with its own data, talking through events.",
            why: "These are exactly the trade-offs interviewers want to hear you reason about.",
            visual: {
              type: "flow",
              nodes: [
                { id: "a", label: "App", icon: "browser", x: 10, y: 50, color: "#ffd23f" },
                { id: "g", label: "Gateway", icon: "shield", x: 34, y: 50, color: "#ff7a1a" },
                { id: "m", label: "Monolith", sub: "the rest", icon: "server", x: 62, y: 22, color: "#2f6bff" },
                { id: "q", label: "Queue", icon: "queue", x: 62, y: 78, color: "#ff5d8f" },
                { id: "i", label: "Invoice service", icon: "file", x: 90, y: 78, color: "#00b37a" },
              ],
              edges: [["a", "g"], ["g", "m"], ["m", "q"], ["q", "i"]],
              steps: [
                { from: "a", to: "g", label: "checkout", note: "Checkout goes through the gateway." },
                { from: "g", to: "m", label: "order", note: "The monolith still handles orders…" },
                { from: "m", to: "q", label: "OrderPlaced", note: "…and publishes an event." },
                { from: "q", to: "i", label: "make PDF", note: "The new Invoice service does its slow work on its own. If it crashes, checkout keeps working." },
              ],
            },
          },
          { id: "cloud-5-p3", kind: "predict", q: "Which of these is a real DOWNSIDE of microservices?", code: "// pick one", options: ["Each service can be deployed on its own", "Network calls fail, and debugging spans many services", "Teams can own separate services", "You can scale just one part"], answer: 1, why: "The others are benefits. Distributed systems are harder to run and debug." },
        ],
        cards: [
          { q: "Monolith vs microservices?", a: "A monolith is one codebase and one deployment: simple and fast early on. Microservices are many small services, each owning a business area and its own data, deployed and scaled independently. They help large teams and uneven load, but add network, data-consistency and operations complexity." },
          { q: "How do microservices communicate?", a: "Synchronously with REST or gRPC when they need an answer now, and asynchronously with events through a broker (Kafka, RabbitMQ, SQS, Azure Service Bus) when they don't. Async reduces coupling and absorbs spikes." },
          { q: "How do you handle a transaction across services?", a: "There's no single database transaction. Use the Saga pattern: each service does its local step and publishes an event; if a later step fails, compensating actions undo the earlier ones, such as refunding the payment." },
          { q: "What does an API gateway do?", a: "It's the single entry point in front of the services: routing, authentication, rate limiting, SSL termination and sometimes response aggregation. Examples: AWS API Gateway, Azure API Management, Kong, NGINX." },
        ],
        quiz: [
          { q: "In microservices, each service should…", a: ["share one big database", "own its own data", "be written in the same language"], c: 1, why: "Database per service keeps them independent." },
          { q: "Best way to send an email after an order without slowing checkout?", a: ["A direct REST call", "A message queue", "A shared table"], c: 1, why: "Async events decouple the slow work." },
          { q: "A startup with two developers should usually start with…", a: ["20 microservices", "a well-structured monolith", "Kubernetes on day one"], c: 1, why: "Split later, when there's a real need." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 6
      {
        id: "cloud-6",
        title: "AWS essentials",
        tldr: "About ten AWS services cover most apps: EC2, S3, Lambda, ECS, RDS, CloudFront, Route 53, IAM, VPC and CloudWatch.",
        lesson: [
          ["The services you'll hear about", "",
`Compute     EC2 (virtual machines)   Lambda (functions, pay per call)
            ECS / Fargate, EKS (containers)   Elastic Beanstalk, App Runner (PaaS)
Storage     S3 (files, static websites)
Databases   RDS (SQL)   DynamoDB (NoSQL)   DocumentDB (MongoDB-compatible)
Network     VPC (private network)   Route 53 (DNS)   CloudFront (CDN)   ALB (load balancer)
Security    IAM (users, roles, policies)   Secrets Manager
Monitoring  CloudWatch (logs, metrics, alarms)`],
          ["IAM: who can do what", "Every action in AWS is checked by <b>IAM</b>. Give people and apps <b>roles</b> with the <b>least privilege</b> they need. Apps on AWS use an IAM role instead of access keys in code.", ""],
          ["Networking in one breath", "A <b>VPC</b> is your private network. <b>Public subnets</b> hold things the internet can reach (the load balancer); <b>private subnets</b> hold your API and database. <b>Security groups</b> are firewalls: allow port 443 to the load balancer, and only the load balancer to the API.", ""],
          ["The CLI", "",
`aws configure                          # set keys and region
aws s3 cp build/ s3://my-site --recursive   # upload a React build
aws s3 ls                              # list buckets
aws ec2 describe-instances             # list VMs
aws logs tail /ecs/my-api --follow     # watch logs`],
        ],
        visual: {
          type: "flow",
          ratio: 0.6,
          nodes: [
            { id: "user", label: "User", icon: "user", x: 6, y: 50, color: "#ffd23f" },
            { id: "dns", label: "Route 53", sub: "DNS", icon: "globe", x: 22, y: 50, color: "#ff7a1a" },
            { id: "cdn", label: "CloudFront", sub: "CDN", icon: "cloud", x: 42, y: 22, color: "#ff7a1a" },
            { id: "s3", label: "S3", sub: "React build", icon: "file", x: 66, y: 12, color: "#00b37a" },
            { id: "alb", label: "Load balancer", icon: "split", x: 42, y: 78, color: "#ff7a1a" },
            { id: "ecs", label: "ECS / EC2", sub: "Express API", icon: "server", x: 66, y: 78, color: "#2f6bff" },
            { id: "db", label: "Database", sub: "Atlas / DocumentDB", icon: "db", x: 90, y: 78, color: "#00b37a" },
            { id: "cw", label: "CloudWatch", sub: "logs + alarms", icon: "gear", x: 90, y: 36, color: "#5b5b6b" },
          ],
          edges: [["user", "dns"], ["dns", "cdn"], ["cdn", "s3"], ["dns", "alb"], ["alb", "ecs"], ["ecs", "db"], ["ecs", "cw"]],
          steps: [
            { from: "user", to: "dns", label: "myapp.com?", note: "<b>Route 53</b> (DNS) turns your domain name into an address." },
            { from: "dns", to: "cdn", label: "website", note: "Website traffic goes to <b>CloudFront</b>, a CDN with servers close to users." },
            { from: "cdn", to: "s3", label: "index.html, JS", note: "CloudFront fetches the React build from <b>S3</b> once and caches it around the world." },
            { from: "dns", to: "alb", label: "api.myapp.com", note: "API calls go to an <b>Application Load Balancer</b>." },
            { from: "alb", to: "ecs", label: "GET /api/students", note: "It forwards them to your Express containers on <b>ECS</b> (or EC2 VMs). Security groups let only the load balancer in." },
            { from: "ecs", to: "db", label: "query", note: "Express talks to the database. The password comes from <b>Secrets Manager</b> through an <b>IAM role</b>, never from code." },
            { from: "ecs", to: "cw", label: "logs, CPU", note: "Logs and metrics go to <b>CloudWatch</b>, which can alert you and trigger autoscaling." },
          ],
        },
        understand: [
          { id: "cloud-6-p1", kind: "match", q: "Match each AWS service to what it does.", pairs: [["EC2", "Virtual machines"], ["S3", "Store files and static websites"], ["Lambda", "Run a function without managing servers"], ["IAM", "Who can do what"], ["CloudFront", "CDN: cache content near users"], ["CloudWatch", "Logs, metrics and alarms"], ["VPC", "Your private network"]] },
          {
            id: "cloud-6-p2", kind: "sim", q: "Simulation: deploy your MERN app on AWS.",
            steps: [
              { short: "Frontend", q: "Where should the React build (static HTML, JS, CSS) live?", options: [{ t: "S3 + CloudFront", ok: true, why: "Static files are cheap and fast from S3, and CloudFront caches them worldwide." }, { t: "A large EC2 server", ok: false, why: "It works, but you'd pay for a server running all day just to hand out files." }, { t: "RDS", ok: false, why: "RDS is a SQL database, not file hosting." }] },
              { short: "API", q: "Your Express API is a Docker image. What's the simplest managed way to run it with autoscaling?", options: [{ t: "ECS on Fargate (or App Runner)", ok: true, why: "You hand AWS the container, and it runs and scales it with no servers to patch." }, { t: "S3", ok: false, why: "S3 stores files; it can't run code." }, { t: "Install Node by hand on one EC2 and hope", ok: false, why: "No autoscaling, and you patch the OS yourself." }] },
              { short: "Database", q: "You use MongoDB. Which option?", options: [{ t: "MongoDB Atlas on AWS, or Amazon DocumentDB", ok: true, why: "Managed, MongoDB-compatible, with backups." }, { t: "JSON files on the container's disk", ok: false, why: "Containers are temporary, so the data would vanish on redeploy." }] },
              { short: "Secrets", q: "How does the API get the database password?", options: [{ t: "Hard-code it in server.js", ok: false, why: "Anyone who sees the code or image sees the password." }, { t: "Secrets Manager, read through the task's IAM role", ok: true, why: "The secret stays encrypted, and the role grants access without keys in code." }] },
              { short: "Security", q: "Who should be able to reach the API containers directly?", options: [{ t: "Everyone on the internet", ok: false, why: "That's a bigger attack surface for no reason." }, { t: "Only the load balancer (a security group rule)", ok: true, why: "The public reaches only the load balancer; the containers sit in private subnets." }] },
            ],
            finish: "Your MERN app is live on AWS: S3 + CloudFront for React, ECS behind a load balancer for Express, Atlas for data.",
            why: "You've just explained a standard AWS architecture, which is a common interview question.",
          },
          { id: "cloud-6-p3", kind: "blank", code: "$ aws [[0]]                                   # set keys and region\n$ aws s3 [[1]] build/ s3://my-site --recursive   # upload the React build\n$ aws [[2]] ls                                 # list your buckets", blanks: [{ options: ["configure", "login", "init"], answer: "configure" }, { options: ["cp", "mv", "push"], answer: "cp" }, { options: ["s3", "ec2", "iam"], answer: "s3" }], why: "aws configure sets you up; aws s3 cp copies files; aws s3 ls lists buckets." },
        ],
        cards: [
          { q: "What is IAM and least privilege?", a: "IAM controls who (users, roles) can do what on which resources, through policies. Least privilege means granting only what's needed: a Lambda that reads one bucket gets read access to that bucket only." },
          { q: "EC2 vs Lambda vs ECS?", a: "EC2 is a virtual machine you manage. ECS runs containers (with Fargate, no servers to manage). Lambda runs individual functions on demand, billed per call, which is great for spiky or event-driven work but has time limits and cold starts." },
          { q: "What is a security group?", a: "A virtual firewall on a resource. For example: allow 443 from anywhere to the load balancer, and allow 4000 only from the load balancer to the API." },
        ],
        quiz: [
          { q: "Where should user-uploaded images go on AWS?", a: ["The EC2 disk", "S3", "IAM"], c: 1, why: "S3 is durable, cheap object storage." },
          { q: "Which service is a CDN?", a: ["CloudFront", "CloudWatch", "Route 53"], c: 0, why: "CloudFront caches content near users." },
          { q: "Giving an app only the permissions it needs is called…", a: ["least privilege", "autoscaling", "high availability"], c: 0, why: "It's a core IAM principle." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 7
      {
        id: "cloud-7",
        title: "Azure essentials",
        tldr: "Azure has the same building blocks as AWS with different names. Learn the mapping and you know both.",
        lesson: [
          ["How Azure is organised", "<b>Subscription</b> = the billing account. <b>Resource group</b> = a folder for one app's resources (web app, database, storage); delete the group and everything goes. <b>Region</b>, e.g. <code>centralindia</code>.", ""],
          ["AWS ↔ Azure in one table", "",
`AWS                     Azure
EC2                     Virtual Machines
Elastic Beanstalk       App Service (web apps & APIs)
Lambda                  Azure Functions
ECS / Fargate           Container Apps
EKS                     AKS (Kubernetes)
S3                      Blob Storage
DocumentDB              Cosmos DB for MongoDB
RDS                     Azure SQL / Database for PostgreSQL
IAM                     Entra ID (formerly Azure AD) + RBAC
Secrets Manager         Key Vault
CloudWatch              Azure Monitor + Application Insights
CodePipeline            Azure DevOps Pipelines / GitHub Actions`],
          ["Managed identity", "Azure gives your app its own identity, so it can read Key Vault or Storage <b>without any password in code</b>. It's the Azure version of an IAM role.", ""],
          ["The az CLI", "",
`az login
az group create --name mern-rg --location centralindia
az webapp up --name mern-api-demo --resource-group mern-rg --runtime "NODE:22-lts"
az webapp log tail --name mern-api-demo --resource-group mern-rg`],
        ],
        visual: {
          type: "term",
          prompt: "you@laptop:~/mern-api$",
          steps: [
            { cmd: "az login", out: "Opening your browser to sign in...\n✓ Signed in. Subscription: Company-Dev", note: "Sign in to Azure (your company's subscription)." },
            { cmd: "az group create --name mern-rg --location centralindia", out: '{ "name": "mern-rg", "location": "centralindia", "provisioningState": "Succeeded" }', note: "Make a <b>resource group</b>: one folder for this app's resources." },
            { cmd: "az cosmosdb create --name mern-db --resource-group mern-rg --kind MongoDB", out: "Creating Cosmos DB account... done (about 5 min)", note: "A managed database that speaks MongoDB, so Mongoose works unchanged." },
            { cmd: 'az webapp up --name mern-api-demo --resource-group mern-rg --runtime "NODE:22-lts"', out: "Zipping and uploading code...\nBuilding with npm install...\nYou can launch the app at http://mern-api-demo.azurewebsites.net", note: "<b>App Service</b> takes your code and runs it. No server to manage." },
            { cmd: 'az webapp config appsettings set --name mern-api-demo --resource-group mern-rg --settings MONGODB_URI="<from Key Vault>"', out: "[ { \"name\": \"MONGODB_URI\", \"value\": null } ]", note: "Settings become <code>process.env</code> in Node. In production, point them at Key Vault." },
            { cmd: "az webapp log tail --name mern-api-demo --resource-group mern-rg", out: "2026-12-18T10:30:02 Server running on port 8080\n2026-12-18T10:30:05 MongoDB connected", note: "Watch the live logs. It's running in Azure!" },
          ],
        },
        understand: [
          { id: "cloud-7-p1", kind: "match", q: "Match each AWS service to its Azure twin.", pairs: [["EC2", "Azure Virtual Machines"], ["S3", "Blob Storage"], ["Lambda", "Azure Functions"], ["Elastic Beanstalk", "App Service"], ["IAM", "Entra ID + RBAC"], ["CloudWatch", "Azure Monitor"], ["EKS", "AKS"], ["DocumentDB", "Cosmos DB for MongoDB"]] },
          {
            id: "cloud-7-p2", kind: "sim", q: "Simulation: deploy your MERN app on Azure.",
            steps: [
              { short: "Organise", q: "First: where do all this app's Azure resources go, so you can manage and delete them together?", options: [{ t: "A resource group", ok: true, why: "A resource group is a folder for related resources. Delete it and everything inside goes too." }, { t: "A storage account", ok: false, why: "A storage account only holds files." }] },
              { short: "Frontend", q: "Where does the React build go?", options: [{ t: "Azure Static Web Apps", ok: true, why: "Made for static frontends: a global CDN, free SSL and GitHub deploys." }, { t: "A Windows VM", ok: false, why: "Far too much to manage just to serve static files." }] },
              { short: "API", q: "What's the simplest managed hosting for the Express API?", options: [{ t: "App Service (or Container Apps for a Docker image)", ok: true, why: "PaaS: push code or a container, and Azure runs and scales it." }, { t: "Blob Storage", ok: false, why: "Blob Storage holds files; it can't run Node." }] },
              { short: "Database", q: "You want MongoDB on Azure.", options: [{ t: "Cosmos DB for MongoDB", ok: true, why: "It's managed and speaks the MongoDB protocol, so Mongoose works." }, { t: "Azure SQL", ok: false, why: "That's a relational SQL database." }] },
              { short: "Secrets", q: "Where should MONGODB_URI live?", options: [{ t: "In Key Vault, read by App Service through a managed identity", ok: true, why: "No secrets in code, and the app authenticates as itself with no password." }, { t: "In the GitHub repo", ok: false, why: "Never commit secrets." }] },
              { short: "Pipeline", q: "How should new code reach production?", options: [{ t: "A GitHub Actions or Azure DevOps pipeline on every merge", ok: true, why: "CI/CD builds, tests and deploys the same way every time." }, { t: "Upload files by FTP by hand", ok: false, why: "Error-prone and untracked." }] },
            ],
            finish: "Your MERN app runs on Azure: Static Web Apps for React, App Service for Express, Cosmos DB for data, and Key Vault for secrets.",
            why: "This is the architecture you'd sketch when asked \"how would you deploy this on Azure?\".",
            visual: {
              type: "flow",
              nodes: [
                { id: "u", label: "User", icon: "user", x: 8, y: 50, color: "#ffd23f" },
                { id: "swa", label: "Static Web Apps", sub: "React", icon: "globe", x: 36, y: 20, color: "#2f6bff" },
                { id: "app", label: "App Service", sub: "Express", icon: "server", x: 36, y: 80, color: "#2f6bff" },
                { id: "kv", label: "Key Vault", icon: "lock", x: 66, y: 50, color: "#ff7a1a" },
                { id: "cos", label: "Cosmos DB", sub: "MongoDB API", icon: "db", x: 92, y: 80, color: "#00b37a" },
              ],
              edges: [["u", "swa"], ["u", "app"], ["app", "kv"], ["app", "cos"]],
              steps: [
                { from: "u", to: "swa", label: "open site", note: "The React app is served by Static Web Apps." },
                { from: "u", to: "app", label: "/api/students", note: "API calls go to App Service." },
                { from: "app", to: "kv", label: "managed identity", note: "App Service reads the connection string from Key Vault using its managed identity." },
                { from: "app", to: "cos", label: "query", note: "Mongoose talks to Cosmos DB just like Atlas." },
              ],
            },
          },
          { id: "cloud-7-p3", kind: "blank", code: "$ az [[0]]                                        # sign in\n$ az group [[1]] --name mern-rg --location centralindia\n$ az webapp [[2]] --name mern-api --resource-group mern-rg", blanks: [{ options: ["login", "signin", "auth"], answer: "login" }, { options: ["create", "new", "add"], answer: "create" }, { options: ["up", "push", "start"], answer: "up" }], why: "az login, az group create, then az webapp up deploys the code in the current folder." },
        ],
        cards: [
          { q: "What is a resource group?", a: "A logical container for related Azure resources (app, database, storage) that share a lifecycle. You manage access, costs and deletion at the group level." },
          { q: "What is a managed identity?", a: "An identity Azure gives your app automatically, so it can access Key Vault, Storage or databases through Entra ID with no passwords or keys in code. It's the equivalent of an IAM role on AWS." },
          { q: "App Service vs Container Apps vs AKS?", a: "App Service is the simplest PaaS for web apps and APIs. Container Apps runs containers with autoscaling and no cluster to manage. AKS is full Kubernetes for many services when you need fine control, and it comes with more operations work." },
        ],
        quiz: [
          { q: "Azure's equivalent of S3 is…", a: ["Blob Storage", "Cosmos DB", "App Service"], c: 0, why: "Object storage for files." },
          { q: "Entra ID used to be called…", a: ["Azure Active Directory", "Azure DevOps", "Azure Monitor"], c: 0, why: "Microsoft renamed Azure AD to Entra ID in 2023." },
          { q: "Which service keeps secrets like connection strings?", a: ["Key Vault", "Blob Storage", "Resource group"], c: 0, why: "Key Vault stores secrets, keys and certificates." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 8
      {
        id: "cloud-8",
        title: "CI/CD: from git push to production",
        tldr: "A pipeline builds, tests and deploys every change automatically, so broken code never reaches users.",
        lesson: [
          ["CI and CD", "<b>Continuous Integration</b>: every push is built and tested automatically. <b>Continuous Delivery/Deployment</b>: passing builds are released to staging and production automatically (sometimes with a manual approval).", ""],
          ["A typical pipeline", "",
`git push → install (npm ci) → lint + test → build Docker image
→ push image to registry (ECR / ACR) → deploy to staging → smoke test
→ deploy to production (rolling / blue-green / canary) → monitor → roll back if needed`],
          ["GitHub Actions example", "",
`name: CI
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm test`],
          ["Deploy strategies", "<b>Rolling</b>: replace servers a few at a time. <b>Blue-green</b>: run the new version beside the old, then switch traffic. <b>Canary</b>: send 5–10% of users to the new version first. Always keep a quick <b>rollback</b>.", ""],
          ["You already use one", "This website deploys this way: <code>git push</code> → Vercel builds → it goes live. Azure DevOps and GitHub Actions do the same for company apps.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "push", label: "git push", icon: "code", x: 7, y: 50, color: "#ffd23f" },
            { id: "build", label: "Install & build", icon: "gear", x: 24, y: 50, color: "#5b5b6b" },
            { id: "test", label: "Tests", icon: "shield", x: 41, y: 50, color: "#ff5d8f" },
            { id: "image", label: "Docker image", icon: "box", x: 58, y: 50, color: "#2f6bff" },
            { id: "stage", label: "Staging", icon: "server", x: 75, y: 50, color: "#ff7a1a" },
            { id: "prod", label: "Production", icon: "cloud", x: 93, y: 50, color: "#00b37a" },
          ],
          edges: [["push", "build"], ["build", "test"], ["test", "image"], ["image", "stage"], ["stage", "prod"]],
          steps: [
            { from: "push", to: "build", label: "push to main", note: "You push to main. GitHub Actions (or Azure DevOps) starts the pipeline automatically." },
            { from: "build", to: "test", label: "npm ci", note: "It installs the exact dependencies and builds." },
            { bad: ["test"], status: { test: "2 failed ✗" }, note: "The tests fail, so the pipeline <b>stops</b>. Broken code never reaches users. You fix it and push again." },
            { from: "test", to: "image", label: "docker build", status: { test: "all passed ✓" }, note: "After the fix, the tests pass. The pipeline builds a Docker image tagged with the commit id." },
            { from: "image", to: "stage", label: "deploy", note: "Deploy to <b>staging</b>, a copy of production, and run smoke tests." },
            { from: "stage", to: "prod", label: "canary 10%", color: "#00b37a", status: { prod: "10% of users" }, note: "Release to production gradually (canary). If errors spike, roll back to the previous image in seconds." },
          ],
        },
        understand: [
          { id: "cloud-8-p1", kind: "arrange", q: "Put the pipeline stages in order.", lines: ["Push code to GitHub", "Install dependencies (npm ci)", "Run the tests", "Build the Docker image", "Push the image to the registry", "Deploy to staging", "Deploy to production"], why: "Test before you build, and stage before you release." },
          { id: "cloud-8-p2", kind: "blank", code: "name: CI\non:\n  [[0]]:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm [[1]]\n      - run: npm [[2]]", blanks: [{ options: ["push", "pull", "commit"], answer: "push" }, { options: ["ci", "start", "publish"], answer: "ci" }, { options: ["test", "deploy", "login"], answer: "test" }], why: "Run on every push to main: a clean install, then the tests." },
          { id: "cloud-8-p3", kind: "match", q: "Match each deployment strategy to its meaning.", pairs: [["Rolling", "Replace servers a few at a time"], ["Blue-green", "Two environments; switch all traffic at once"], ["Canary", "Send a small % of users to the new version first"], ["Rollback", "Go back to the last good version"]] },
        ],
        cards: [
          { q: "What is CI/CD?", a: "Continuous Integration builds and tests every change automatically, so problems show up early. Continuous Delivery/Deployment releases passing builds automatically, so releases are small, frequent and repeatable." },
          { q: "How do you deploy with zero downtime?", a: "Rolling or blue-green deployments behind a load balancer with health checks. The new version must pass its health checks before it gets traffic, and the old one keeps serving until then." },
          { q: "npm ci vs npm install?", a: "npm ci installs exactly what package-lock.json says, starts from a clean folder, and fails if the lock file doesn't match, so builds are reproducible. It's the right choice in pipelines." },
        ],
        quiz: [
          { q: "What should happen when tests fail in CI?", a: ["Deploy anyway", "Stop the pipeline", "Delete the branch"], c: 1, why: "Failing tests block the release." },
          { q: "Sending 5% of users to a new version first is called…", a: ["a canary release", "blue-green", "a hotfix"], c: 0, why: "Like a canary in a coal mine: an early warning." },
          { q: "How does this very website get deployed?", a: ["Copying files by hand", "A git push makes Vercel build and deploy", "Emailing the code"], c: 1, why: "That's CI/CD in action." },
        ],
        challenges: [],
      },
    ],
  });
})();
