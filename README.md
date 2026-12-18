# API Playground

A colourful, interactive website for learning REST APIs with Node.js and Express.
The site has a real API inside it, so every button sends a real request.

## Run it on your computer

```
cd api-learning-site
npm install
npm start
```

Open **http://localhost:5050** in your browser.

While you're editing `server.js`, use `npm run dev` instead. The server restarts each time you save.

## What's inside

| File | What it does |
|---|---|
| `server.js` | The Express server: serves the website **and** the API under `/api` |
| `public/index.html` | The page layout |
| `public/style.css` | The colours and design |
| `public/app.js` | The interactive parts (playground, missions, quiz), which call the API with `fetch()` |

## API routes

| Method | URL | What it does |
|---|---|---|
| GET | `/api/students` | All students |
| GET | `/api/students/:id` | One student (404 if missing) |
| POST | `/api/students` | Create a student (body: name, age, course) |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/hello/:name` | Greeting (route parameter) |
| GET | `/api/add?a=5&b=3` | Adds two numbers (query parameters) |
| POST | `/api/reset` | Puts the data back to the start |

Data is kept in memory, so it resets whenever the server restarts.

## Live site (Vercel)

**https://api-playground-neon.vercel.app**

This GitHub repo is connected to Vercel, so every `git push` to `main` deploys a new version automatically.

`server.js` exports the Express `app` (Vercel runs it as a serverless function) and only calls
`app.listen()` when you run it yourself with `npm start`. Vercel serves the `public/` folder directly.

**Note:** On Vercel, the in-memory student list can reset at any time, because Vercel starts and stops
server instances on its own. A student you just added may disappear. That's expected: real apps
store data in a database such as MongoDB, which is the next thing to learn.
