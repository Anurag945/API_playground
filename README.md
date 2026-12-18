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

## Host it online (free) on Render

1. Put this folder on GitHub. Leave out `node_modules`; the `.gitignore` already does this.
2. Go to render.com, then **New → Web Service**, and pick your repository.
3. Set **Build command** to `npm install` and **Start command** to `npm start`.
4. Click Deploy. Render gives you a public link.

The server reads `process.env.PORT`, so it works on Render, Railway or any Node host without changes.
