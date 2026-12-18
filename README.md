# MERN Practice

A colourful, interactive site for learning the MERN stack by writing real code.

- **9 subjects, 53 lessons**: JavaScript → Node + Express → MongoDB → React → SQL → Auth & Security →
  Cloud & DevOps → System Design → My Projects (interview prep for my own CRM, Helpdesk and Genzy Sip)
- **SQL practice console** running real SQLite in the browser (sql.js), with self-checking tasks
- Every lesson follows the same order: **in one line** → **step-by-step animation** → short reading → **no-typing practice**
  (predict the output, find the bug, put code in order, fill blanks, match, deploy simulations) →
  **interview cards** → quiz → optional typed coding challenges (56, checked by tests)
- **Linux terminal simulator** with a pretend file system and self-checking tasks (Cloud lessons 2 and 3)
- **AWS and Azure deploy simulations**, plus microservices, Docker and CI/CD
- Progress is **saved to your account in MongoDB** (`/api/progress`), so it follows you to any device
- **API Playground**: send real requests to a live Express + MongoDB API
- Animated login page

## Run it on your computer

```
cd api-learning-site
npm install
npm run create-admin   # first time only: make your admin login
npm start
```

Open **http://localhost:5050** and log in.

## Private: login required

The whole site is private. Visitors who aren't logged in see only the login page, and there's no sign-up.
- **Admin panel** (`/admin.html`): add people, give them a new password, turn accounts off and on, delete them.
- Each person can change their own password on **My account** (click your name in the top bar).
- Passwords are stored as scrypt hashes, never as text. Logins use a signed, HttpOnly cookie that lasts 7 days.
- After 5 wrong passwords, that username is blocked for 10 minutes from that IP address.
- `npm run create-admin` makes or repairs an admin from the terminal, for example if you forget your password.

Needs two settings in `.env`: `MONGODB_URI` (logins are stored in MongoDB) and `SESSION_SECRET`.

While you're editing files, use `npm run dev` instead. It restarts the server every time you save.

## Connect MongoDB Atlas (free)

Without a database, the Playground keeps students in memory, so they disappear whenever the server restarts.
To save them for real:

1. Sign up at **mongodb.com/atlas** and create a free **M0** cluster.
2. **Database Access** → add a database user with a username and password. Write them down.
3. **Network Access** → *Add IP Address* → *Allow access from anywhere* (`0.0.0.0/0`). Vercel needs this.
4. **Database** → *Connect* → *Drivers* → copy the connection string. It looks like
   `mongodb+srv://USER:<db_password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
5. In this folder, copy `.env.example` to a new file called `.env`, paste your string after `MONGODB_URI=`,
   replace `<db_password>` with your password, and add a database name after `.net/`, for example `.net/mern_practice?`.
6. Restart with `npm start`. The terminal should say `Database: MongoDB`.

`.env` is listed in `.gitignore`, so your password never goes to GitHub.

**On Vercel:** Project → Settings → Environment Variables → add `MONGODB_URI` with the same value, then redeploy.

## What's inside

| File | What it does |
|---|---|
| `server.js` | Express server: login, admin API, the site, and the `/api` routes |
| `lib/auth.js`, `lib/passwords.js` | Login cookies, password hashing, admin checks, brute-force block |
| `models/User.js` | Who can log in (the `users` collection) |
| `models/Student.js` | The Mongoose model for the Playground's `students` collection |
| `scripts/create-admin.js` | `npm run create-admin`: make an admin from the terminal |
| `public/` | **Open to everyone:** only `login.html`, `style.css` and `vendor/` (React + Babel) |
| `private/` | **Login required:** everything else |
| `private/index.html` | Home page: subjects and progress |
| `private/learn.html`, `learn.js`, `learn.css` | Lesson pages (`learn.html#express-3` = Express, Lesson 3) |
| `private/admin.html`, `admin.js` | Admin panel |
| `private/account.html` | Change your own password |
| `private/content/*.js` | **All lessons, challenges and quizzes.** `extras.js` adds animations, practice and interview cards to the MERN lessons; `cloud.js` is the Cloud & DevOps subject |
| `private/content/sqlcourse.js`, `auth.js`, `design.js`, `projects.js` | SQL, Auth & Security, System Design and My Projects subjects |
| `private/visuals.js` | Animation engine: `flow`, `trace`, `boxes`, `term` |
| `private/practice.js` | No-typing exercises, the Linux terminal simulator, the SQL console, interview cards |
| `public/vendor/sql-wasm.*` | SQLite for the browser (sql.js) |
| `models/Progress.js` | Each person's finished activities |
| `private/runner.js`, `worker.js`, `shims/` | Run challenge code in the browser and check it with tests |
| `private/playground.html`, `app.js` | The API Playground |
| `private/selftest.html` | Checks that every challenge's solution passes and every starter fails. Open it after editing content |

## API routes

| Method | URL | What it does |
|---|---|---|
| GET | `/api/info` | Which database is in use |
| GET | `/api/students` | All students |
| GET | `/api/students/:id` | One student (404 if missing) |
| POST | `/api/students` | Create a student (body: name, age, course) |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/hello/:name` | Greeting (route parameter) |
| GET | `/api/add?a=5&b=3` | Adds two numbers (query parameters) |
| POST | `/api/reset` | Puts the 3 starting students back |

## Hosting

This repo deploys to Vercel. `server.js` exports the Express `app` for Vercel and only calls `app.listen()`
when you run it yourself.

Vercel needs both `MONGODB_URI` and `SESSION_SECRET` under Project → Settings → Environment Variables.
Vercel serves `public/` straight from its CDN without asking the server, which is why the private pages
live in `private/` instead.
