// Auth & Security: sessions vs tokens, JWT, SSO/OAuth, RBAC, passwords, web attacks.
window.SUBJECTS = window.SUBJECTS || [];
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });
  const JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQyIiwicm9sZSI6InN0dWRlbnQiLCJleHAiOjE3NjYwNTA4MDB9.3U2CRJmW9CvMc5fLb-3wvag3Zxzqdep84Ge2s_F8gAs";

  window.SUBJECTS.push({
    id: "auth",
    name: "Auth & Security",
    short: "Auth",
    color: "#ff5d8f",
    ink: "#17171f",
    runner: "none",
    blurb: "Sessions vs JWT, SSO and OAuth, roles and permissions, password storage, and the attacks every web developer must stop.",
    chapters: [
      // ------------------------------------------------------------ 1
      {
        id: "auth-1",
        title: "Who are you? What may you do?",
        tldr: "Authentication proves who you are; authorization decides what you may do. Sessions keep login state on the server; tokens carry it with each request.",
        lesson: [
          ["AuthN vs AuthZ", "<b>Authentication</b> means proving who you are (password, Google login, OTP). <b>Authorization</b> means deciding what you may do (an admin can delete users, a student can't). A 401 means authentication failed; a 403 means authorization failed.", ""],
          ["Sessions (stateful)", "After login the server creates a <b>session record</b> (in memory, Redis or a database) and sends only a random session id in a cookie. On every request it looks that id up. It's easy to revoke: just delete the record.", ""],
          ["Tokens (stateless)", "After login the server <b>signs a token</b> (usually a JWT) containing the user id and role. The client sends it back each time, and the server only checks the signature, with no lookup. That scales easily across many servers, but the token is hard to revoke before it expires.", ""],
          ["What this website does", "Your login here is a signed cookie (token-style), but the server also checks the database on every request, so an admin can turn an account off instantly. That's a common, practical middle ground.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "br", label: "Browser", icon: "browser", x: 10, y: 50, color: "#ffd23f" },
            { id: "sv", label: "Server", icon: "server", x: 50, y: 50, color: "#2f6bff" },
            { id: "st", label: "Session store", sub: "Redis / DB", icon: "db", x: 88, y: 50, color: "#00b37a" },
          ],
          edges: [["br", "sv"], ["sv", "st"]],
          steps: [
            { from: "br", to: "sv", label: "username + password", note: "Login: the server checks the password." },
            { from: "sv", to: "st", label: "create session abc123", note: "<b>The session way</b>: the server saves a session record…" },
            { from: "sv", to: "br", label: "Cookie: sid=abc123", note: "…and sends back only a random id in a cookie." },
            { from: "br", to: "sv", label: "GET /orders + sid", note: "Every request brings the cookie along automatically." },
            { from: "sv", to: "st", label: "look up abc123", note: "The server looks the session up each time. That's <b>stateful</b>." },
            { from: "sv", to: "br", label: "JWT {id, role} + signature", color: "#ff5d8f", note: "<b>The token way</b>: the server signs the user's id and role into a token instead." },
            { from: "br", to: "sv", label: "GET /orders + JWT", color: "#ff5d8f", note: "The server just verifies the signature, with no lookup. That's <b>stateless</b>, and it's easy to scale across many servers." },
          ],
        },
        understand: [
          { id: "auth-1-p1", kind: "match", q: "Match each term to its meaning.", pairs: [["Authentication", "Who are you?"], ["Authorization", "What may you do?"], ["401", "Not logged in / bad token"], ["403", "Logged in, but not allowed"], ["Session", "Login state kept on the server"], ["JWT", "A signed token the client carries"]] },
          { id: "auth-1-p2", kind: "predict", q: "A logged-in student calls an admins-only route. Best response?", code: "DELETE /api/users/7\nAuthorization: Bearer <valid student token>", options: ["200", "401", "403", "404"], answer: 2, why: "We know who they are (so not 401), but they aren't allowed: 403 Forbidden." },
          { id: "auth-1-p3", kind: "predict", q: "A user's password was stolen. You must log them out on ALL devices right now. Which setup makes that easy?", code: "// pick one", options: ["Pure JWTs with a 7-day expiry", "Server sessions you can delete, or tokens with a version the server checks", "Neither: it's impossible", "Clearing the browser cache"], answer: 1, why: "A pure JWT stays valid until it expires. Deleting server sessions, or bumping a token version that the server checks (like this site does), logs them out at once." },
        ],
        cards: [
          { q: "Session vs JWT?", a: "\"Sessions keep state on the server and send a random id in a cookie: easy to revoke, but you need a shared store when scaling. JWTs are signed tokens carrying the user info, verified without a lookup: easy to scale across services, but hard to revoke before expiry, so keep them short-lived and add refresh tokens.\"" },
          { q: "Authentication vs authorization?", a: "\"Authentication verifies identity, i.e. login. Authorization checks permissions for an action, using roles and ownership. You authenticate once; you authorize on every protected action.\"" },
          { q: "Where should a web app keep tokens?", a: "\"In an httpOnly, Secure, SameSite cookie, so JavaScript (and therefore XSS) can't read it. localStorage is readable by any script on the page. With cookies, also defend against CSRF with SameSite, CSRF tokens or origin checks.\"" },
        ],
        quiz: [
          { q: "Wrong password gets which status?", a: ["401", "403", "500"], c: 0, why: "Authentication failed." },
          { q: "Which is stateless?", a: ["Server sessions", "Signed JWTs", "Both"], c: 1, why: "The server stores nothing per login." },
          { q: "Which is easier to revoke instantly?", a: ["A server session", "A long-lived JWT"], c: 0, why: "Delete the session record and it's gone." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 2
      {
        id: "auth-2",
        title: "JWT up close",
        tldr: "A JWT is header.payload.signature. Anyone can read the payload, but only the server (with the secret) can make a valid signature.",
        lesson: [
          ["Three parts, separated by dots", "This is a real token. Paste it into jwt.io to see inside it.",
`${JWT}

header    → {"alg":"HS256","typ":"JWT"}
payload   → {"id":"42","role":"student","exp":1766050800}
signature → HMAC-SHA256(header + "." + payload, SECRET)`],
          ["Readable, not secret", "The payload is just base64url-encoded, not encrypted. Anyone holding the token can read it, so <b>never</b> put passwords or private data in it.", ""],
          ["Signing and verifying in Express", "",
`const jwt = require("jsonwebtoken");

// at login
const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "15m" });

// in middleware, on every request
try {
  req.user = jwt.verify(token, process.env.JWT_SECRET);  // throws if tampered with or expired
  next();
} catch {
  res.status(401).json({ error: "Invalid or expired token" });
}`],
          ["Access + refresh tokens", "Keep the <b>access token</b> short (5–15 minutes). A longer-lived <b>refresh token</b> (in an httpOnly cookie, stored server-side so it can be revoked) gets a new access token when the old one expires.", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: "jwt.sign({ id: 42, role: \"student\" }, SECRET)", rows: [{ label: "token", items: [B("h", "header", "{alg: HS256}"), B("p", "payload", "{id: 42, role: student}"), B("s", "signature", "3U2CRJ…")] }], note: "The server signs the header and payload with its secret. The signature is a fingerprint of both." },
            { code: "// attacker decodes the payload and edits it", rows: [{ label: "token", items: [B("h", "header", "{alg: HS256}"), B("p", "payload", "{id: 42, role: admin}", "new"), B("s", "signature", "3U2CRJ…")] }], note: "An attacker can read and edit the payload, changing <b>role</b> to admin…" },
            { code: "jwt.verify(token, SECRET)", rows: [{ label: "token", items: [B("h", "header", "{alg: HS256}"), B("p", "payload", "{role: admin}"), B("s", "signature", "doesn't match!", "dim")] }], result: "invalid signature → 401", note: "…but the old signature no longer matches the new payload, and they can't make a new one without the secret. verify throws, and the API says 401." },
            { code: "// honest token, a while later", rows: [{ label: "token", items: [B("h", "header"), B("p", "payload", "exp: 10:15", "hit"), B("s", "signature", "valid ✓")] }], result: "after 10:15 → TokenExpiredError → 401", note: "<b>exp</b> makes tokens expire. The app then uses its refresh token to get a new access token." },
          ],
        },
        understand: [
          { id: "auth-2-p1", kind: "bug", code: `function requireAuth(req, res, next) {\n  const token = req.headers.authorization?.split(" ")[1];\n  const data = jwt.decode(token);\n  if (!data) return res.status(401).json({ error: "Login required" });\n  req.user = data;\n  next();\n}`, line: 3, why: "jwt.decode only READS the payload; it doesn't check the signature, so a forged token passes. Use jwt.verify with the secret (inside try/catch).", fix: "  const data = jwt.verify(token, process.env.JWT_SECRET);" },
          { id: "auth-2-p2", kind: "predict", q: "Can browser JavaScript read the role inside a JWT?", code: `const payload = token.split(".")[1];\nconsole.log(JSON.parse(atob(payload)).role);`, options: ["No, it's encrypted", "Yes: it prints the role", "Only the server can", "Only with the secret"], answer: 1, why: "The payload is only encoded. Reading needs no secret; only signing does." },
          { id: "auth-2-p3", kind: "blank", code: 'const token = jwt.[[0]](\n  { id: user.id, role: user.role },\n  process.env.[[1]],\n  { expiresIn: "[[2]]" }\n);', blanks: [{ options: ["sign", "verify", "decode"], answer: "sign" }, { options: ["JWT_SECRET", "PASSWORD", "MONGODB_URI"], answer: "JWT_SECRET" }, { options: ["15m", "100y", "never"], answer: "15m" }], why: "sign creates the token with the server's secret, and access tokens should be short-lived." },
        ],
        cards: [
          { q: "What's inside a JWT?", a: "\"Three base64url parts: a header (the algorithm), a payload of claims (user id, role, exp) and a signature made with the server's secret. Anyone can read the payload, but nobody can change it without breaking the signature.\"" },
          { q: "How do you handle expiry and refresh?", a: "\"Short-lived access tokens, a few minutes, plus a refresh token in an httpOnly cookie that's stored server-side so it can be revoked. When the API returns 401 for an expired token, the client calls /refresh, gets a new access token, and retries.\"" },
          { q: "How do you log out with JWTs?", a: "\"Delete the refresh token server-side and clear the cookie. The short access token dies soon anyway. For instant revocation, keep a token version or a denylist that the server checks.\"" },
        ],
        quiz: [
          { q: "Which part of a JWT proves it wasn't changed?", a: ["Header", "Payload", "Signature"], c: 2, why: "Only the secret can make a matching signature." },
          { q: "Is a JWT payload encrypted?", a: ["Yes", "No, only encoded"], c: 1, why: "Never put secrets in it." },
          { q: "Which function checks a JWT properly?", a: ["jwt.decode", "jwt.verify", "JSON.parse"], c: 1, why: "verify checks the signature and the expiry." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 3
      {
        id: "auth-3",
        title: "SSO and \"Login with Google\"",
        tldr: "With SSO and OAuth, your app never sees the password: users sign in at a central server, and your app receives tokens that it trusts.",
        lesson: [
          ["Single sign-on", "One login for many apps: users sign in at a central auth server, and every app trusts the tokens it issues. Your CRM works this way: a central auth server issues JWTs, and the CRM API verifies them.", ""],
          ["OAuth 2.0 + OpenID Connect", "For \"Login with Google\", your app redirects to Google, the user signs in and agrees, and Google redirects back with a short-lived <b>code</b>. Your server swaps that code (plus its client secret) for tokens, server-to-server.", ""],
          ["Which token is which", "<b>ID token</b> (OpenID Connect): who the user is (name, email), for your app. <b>Access token</b>: permission to call an API (such as Google Calendar) on the user's behalf. <b>Refresh token</b>: gets new access tokens.", ""],
          ["PKCE", "Browser and mobile apps can't keep a client secret, so they use <b>PKCE</b>: a random value that proves the app finishing the login is the same one that started it.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "user", label: "Browser", icon: "browser", x: 10, y: 50, color: "#ffd23f" },
            { id: "app", label: "Your app", sub: "server", icon: "server", x: 50, y: 80, color: "#2f6bff" },
            { id: "idp", label: "Google", sub: "auth server", icon: "globe", x: 88, y: 22, color: "#ff5d8f" },
          ],
          edges: [["user", "app"], ["user", "idp"], ["app", "idp"]],
          steps: [
            { from: "user", to: "app", label: "Login with Google", note: "The user clicks \"Login with Google\" on your site." },
            { from: "app", to: "user", label: "redirect → Google", note: "Your app sends the browser to Google's sign-in page, with your app id and the permissions you want." },
            { from: "user", to: "idp", label: "sign in + consent", note: "The user signs in <b>at Google</b>, never on your site, and agrees to share their email." },
            { from: "idp", to: "user", label: "back with ?code=…", note: "Google sends the browser back to your app with a one-time <b>code</b>." },
            { from: "app", to: "idp", label: "code + client secret", note: "Your server swaps the code for tokens server-to-server, so tokens never sit in the URL." },
            { from: "idp", to: "app", label: "ID token + access token", color: "#00b37a", note: "The ID token says who the user is. Your app then creates its own session or JWT for them." },
          ],
        },
        understand: [
          { id: "auth-3-p1", kind: "arrange", q: "Order the \"Login with Google\" flow.", lines: ["User clicks \"Login with Google\"", "App redirects the browser to Google", "User signs in and consents at Google", "Google redirects back with a one-time code", "App's server swaps the code for tokens", "App creates its own session for the user"], why: "This is the authorization code flow." },
          { id: "auth-3-p2", kind: "match", q: "Match each token or term to its job.", pairs: [["ID token", "Who the user is"], ["Access token", "Permission to call an API"], ["Refresh token", "Gets a new access token"], ["Authorization code", "One-time code swapped for tokens"], ["PKCE", "Proves the same app finishes the login"]] },
          { id: "auth-3-p3", kind: "predict", q: "Does your app ever see the user's Google password?", code: "// Login with Google (OAuth 2.0 / OpenID Connect)", options: ["Yes, Google sends it", "No: the user types it only on Google", "Only as a hash", "Only the first time"], answer: 1, why: "That's the point of OAuth: you get tokens, never the password." },
        ],
        cards: [
          { q: "What is SSO, and how did it work in your CRM?", a: "\"One login across company apps. Users authenticate at a central auth server that issues a signed JWT. The CRM API verifies that token on every request and resolves the user's identity and role (identities live in MySQL), so the CRM never handles passwords itself.\"" },
          { q: "OAuth vs OpenID Connect?", a: "\"OAuth 2.0 is authorization: letting an app access an API on your behalf, using access tokens. OpenID Connect adds authentication on top: an ID token saying who you are. 'Login with Google' uses both.\"" },
          { q: "Why use the authorization code flow?", a: "\"URLs leak into browser history, logs and referrers. A short-lived code is exchanged server-to-server, with PKCE for public clients, so the tokens never travel through the address bar.\"" },
        ],
        quiz: [
          { q: "Which token tells your app who the user is?", a: ["Access token", "ID token", "Refresh token"], c: 1, why: "OpenID Connect's ID token." },
          { q: "In OAuth, where does the user type their Google password?", a: ["On your site", "On Google's site", "In an email"], c: 1, why: "Your app never sees it." },
          { q: "PKCE is mainly for…", a: ["Apps that can't keep a secret (SPAs, mobile)", "Databases", "Password hashing"], c: 0, why: "It replaces the client secret for public clients." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 4
      {
        id: "auth-4",
        title: "Roles, permissions and ownership",
        tldr: "Check every permission on the server: the role for the action, and ownership for the specific record. Hiding a button is not security.",
        lesson: [
          ["Role-based access control (RBAC)", "Each user has a role, and each role has permissions. Check them on the <b>server</b>, in middleware, for every protected route.",
`function requireRole(...roles) {
  return (req, res, next) =>
    roles.includes(req.user.role) ? next() : res.status(403).json({ error: "Not allowed" });
}

app.delete("/api/users/:id", requireAuth, requireRole("admin"), deleteUser);`],
          ["Ownership checks (IDOR)", "Roles aren't enough. A sales rep may edit deals, but only <b>their own</b>. Forgetting this is called <b>IDOR</b> (Insecure Direct Object Reference): changing /deals/41 to /deals/42 shows someone else's deal.",
`const deal = await Deal.findOne({ _id: req.params.id, owner: req.user.id });
if (!deal) return res.status(404).json({ error: "Not found" });`],
          ["The UI is not security", "Hiding a button in React is good UX, but anyone can call your API with curl or Postman. The server must check every time.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "rep", label: "Sales rep", icon: "user", x: 8, y: 22, color: "#22c3e6" },
            { id: "adm", label: "Admin", icon: "user", x: 8, y: 78, color: "#ffd23f" },
            { id: "mw", label: "requireRole(\"admin\")", icon: "shield", x: 40, y: 50, color: "#ff5d8f" },
            { id: "deny", label: "403", sub: "not allowed", icon: "lock", x: 72, y: 18, color: "#ff3b5c" },
            { id: "route", label: "DELETE /users/7", icon: "code", x: 72, y: 70, color: "#2f6bff" },
            { id: "done", label: "200", sub: "deleted", icon: "file", x: 94, y: 70, color: "#00b37a" },
          ],
          edges: [["rep", "mw"], ["adm", "mw"], ["mw", "deny"], ["mw", "route"], ["route", "done"]],
          steps: [
            { from: "rep", to: "mw", label: "DELETE /users/7", note: "A sales rep tries an admin action, perhaps from Postman, bypassing the UI." },
            { from: "mw", to: "deny", label: "role = sales", color: "#ff3b5c", note: "The middleware reads the role from the <b>verified token</b>. It isn't admin, so 403 and the route never runs." },
            { from: "adm", to: "mw", label: "DELETE /users/7", note: "Now an admin makes the same request." },
            { from: "mw", to: "route", label: "next()", color: "#00b37a", note: "The role matches, so next() lets it through." },
            { from: "route", to: "done", label: "deleted", color: "#00b37a", note: "The route runs. Every protected route gets this check on the server." },
          ],
        },
        understand: [
          { id: "auth-4-p1", kind: "bug", code: `app.get("/api/deals/:id", requireAuth, async (req, res) => {\n  const deal = await Deal.findById(req.params.id);\n  if (!deal) return res.status(404).json({ error: "Not found" });\n  res.json(deal);\n});`, line: 2, why: "Any logged-in user can read any deal just by changing the id (IDOR). Scope the query to the owner (or check the role).", fix: "  const deal = await Deal.findOne({ _id: req.params.id, owner: req.user.id });" },
          { id: "auth-4-p2", kind: "arrange", q: "Build a role-check middleware.", lines: ["function requireRole(...roles) {", "  return (req, res, next) => {", "    if (!roles.includes(req.user.role)) {", `      return res.status(403).json({ error: "Not allowed" });`, "    }", "    next();", "  };", "}"], why: "It returns a middleware that blocks with 403 or calls next()." },
          { id: "auth-4-p3", kind: "predict", q: "A sales rep un-hides the admin-only Delete button in DevTools and clicks it. The API has no role check. What happens?", code: '// React: {user.role === "admin" && <button>Delete</button>}', options: ["Nothing: React blocks it", "The delete succeeds", "The browser refuses", "MongoDB refuses"], answer: 1, why: "The UI is just a convenience. Without a server check, the request is accepted." },
        ],
        cards: [
          { q: "What is RBAC?", a: "\"Role-based access control: users get roles, roles get permissions, and the server checks the permission for each action. It's simple to manage; for finer rules like own vs team data, combine it with ownership checks or attribute-based rules.\"" },
          { q: "What is IDOR, and how do you prevent it?", a: "\"Insecure direct object reference: the API trusts an id from the client without checking that the caller may access it, so changing /orders/41 to /orders/42 leaks data. Prevent it by scoping queries to the owner or tenant, or checking permission on each object.\"" },
          { q: "Where do you enforce permissions?", a: "\"On the server, in middleware or the service layer, on every request. The frontend only hides things for user experience.\"" },
        ],
        quiz: [
          { q: "Which response for 'logged in but wrong role'?", a: ["401", "403", "404"], c: 1, why: "Forbidden." },
          { q: "Changing /orders/41 to /orders/42 shows another user's order. This is…", a: ["XSS", "IDOR", "CSRF"], c: 1, why: "A missing ownership check." },
          { q: "Hiding admin buttons in React is…", a: ["enough security", "UX only; the server must check too"], c: 1, why: "Anyone can call the API directly." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 5
      {
        id: "auth-5",
        title: "Storing passwords safely",
        tldr: "Store a slow, salted hash (bcrypt, scrypt, Argon2), never the password. Rate-limit logins, give one generic error, and make reset links single-use.",
        lesson: [
          ["Hashing vs encryption", "<b>Encryption</b> can be reversed with a key, for data you need back. <b>Hashing</b> is one-way, for passwords: you only ever compare. Store password <b>hashes</b>, never passwords.", ""],
          ["Salt and slowness", "A <b>salt</b> is random data added per user, so two people with the same password get different hashes, and precomputed tables become useless. bcrypt, scrypt and Argon2 are deliberately <b>slow</b>, which makes guessing billions of passwords impractical. MD5 and SHA-256 are fast, and that's bad for passwords.",
`const bcrypt = require("bcrypt");
const hash = await bcrypt.hash(password, 12);    // 12 = cost factor (slowness)
const ok = await bcrypt.compare(attempt, hash);  // true or false`],
          ["Protect the login", "Rate-limit and temporarily lock after several wrong tries. Use the same message for \"no such user\" and \"wrong password\" so attackers can't discover accounts. (This website does both.)", ""],
          ["Password reset, done right", "Create a long random token → store its <b>hash</b> with an expiry (say 30 minutes) → email a link → when it's used, check it, save the new password hash, <b>delete</b> the token and log out other sessions.", ""],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: 'bcrypt.hash("secret123", 12)', rows: [{ label: "users", items: [B("r", "Riya", "password: secret123"), B("k", "Kabir", "password: secret123")] }], note: "Riya and Kabir happen to choose the same password." },
            { code: "// each gets a random salt", rows: [{ label: "stored hashes", items: [B("r", "Riya", "$2b$12$Q9z…(salt A)", "new"), B("k", "Kabir", "$2b$12$Lm4…(salt B)", "new")] }], note: "Different random <b>salts</b> make the stored hashes completely different. Nobody can tell they share a password." },
            { code: "// attacker steals the database", rows: [{ label: "stored hashes", items: [B("r", "Riya", "$2b$12$Q9z…", "dim"), B("k", "Kabir", "$2b$12$Lm4…", "dim")] }], result: "≈ 100 guesses/second (bcrypt) vs billions (MD5)", note: "Hashes can't be reversed, and bcrypt is so slow that guessing takes forever. Precomputed tables don't help, because of the salts." },
            { code: 'bcrypt.compare("secret123", riya.hash)', rows: [{ label: "login", items: [B("r", "Riya", "hash(attempt + salt A) = stored ✓", "hit")] }], result: "true → logged in", note: "At login, the attempt is hashed with the same salt and compared. The real password is never stored." },
          ],
        },
        understand: [
          { id: "auth-5-p1", kind: "match", q: "Match each term to its meaning.", pairs: [["Hashing", "One-way: you can only compare"], ["Encryption", "Two-way: reversible with a key"], ["Salt", "A random value added per user"], ["bcrypt cost factor", "How slow each hash is"], ["MD5", "Too fast: unsafe for passwords"]] },
          { id: "auth-5-p2", kind: "bug", code: `const user = await User.findOne({ email });\nif (!user) return res.status(401).json({ error: "No account with that email" });\nif (!(await bcrypt.compare(password, user.hash))) {\n  return res.status(401).json({ error: "Wrong password" });\n}`, line: 2, why: "Different messages tell attackers which emails have accounts (user enumeration). Use one message for both cases.", fix: `if (!user) return res.status(401).json({ error: "Wrong email or password" });` },
          { id: "auth-5-p3", kind: "arrange", q: "Order a safe password reset.", lines: ["User asks to reset their password", "Server creates a long random token", "Server stores the token's hash with a 30-minute expiry", "Server emails a link containing the token", "User opens the link and sets a new password", "Server checks token and expiry, saves the new hash, deletes the token"], why: "Random, hashed, expiring and single-use." },
        ],
        cards: [
          { q: "How do you store passwords securely?", a: "\"With a slow, salted hash (bcrypt, scrypt or Argon2), storing only the hash and comparing with the library's compare function. Passwords never get logged or emailed.\"" },
          { q: "What is a salt, and why use one?", a: "\"Random data added to each password before hashing and stored with the hash. Identical passwords then produce different hashes, and precomputed rainbow tables become useless.\"" },
          { q: "How do you protect a login endpoint?", a: "\"Rate limiting and temporary lockouts, one generic error message, HTTPS, slow hashing, optional 2FA, and alerts on suspicious activity.\"" },
        ],
        quiz: [
          { q: "Passwords should be…", a: ["encrypted", "hashed with a slow, salted algorithm", "stored as plain text"], c: 1, why: "One-way and slow." },
          { q: "Why is bcrypt better than SHA-256 for passwords?", a: ["It's deliberately slow, with built-in salts", "It's shorter", "It's newer"], c: 0, why: "Slowness defeats guessing." },
          { q: "A reset token should be…", a: ["reusable forever", "random, expiring and single-use", "the user's id"], c: 1, why: "So old links are useless." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 6
      {
        id: "auth-6",
        title: "Web attacks and how to stop them",
        tldr: "Injection, XSS, CSRF and broken access control top the list. Validate input, escape output, use SameSite cookies, and check permissions on the server.",
        lesson: [
          ["Injection (SQL and NoSQL)", "Input that changes your query. SQL: <code>?id=1 OR 1=1</code>. MongoDB: sending <code>{ \"$ne\": null }</code> as a password. Fixes: parameterized queries, type checks (a password must be a string), and a validator like zod or Joi.",
`// body = { "email": "a@b.com", "password": { "$ne": null } }  ← an injection attempt
if (typeof req.body.password !== "string") return res.status(400).end();`],
          ["XSS (cross-site scripting)", "An attacker's text gets rendered as HTML and JavaScript in other people's browsers. React escapes text by default; <code>dangerouslySetInnerHTML</code> and <code>innerHTML</code> don't. Sanitize, and set a Content-Security-Policy.", ""],
          ["CSRF (cross-site request forgery)", "Another site makes the victim's browser send a request to yours, cookies included. Defences: SameSite cookies, CSRF tokens, and checking the Origin header (this website does).", ""],
          ["The checklist", "",
`HTTPS everywhere               helmet() security headers
CORS: only your own sites      rate limiting (express-rate-limit)
validate every input           secrets in env vars / Key Vault
least-privilege DB users       update dependencies (npm audit)`],
        ],
        visual: {
          type: "boxes",
          steps: [
            { code: 'comment = "<img src=x onerror=stealCookies()>"', rows: [{ label: "saved comment", items: [B("c", "<img onerror=…>", "posted by an attacker")] }], note: "An attacker posts a \"comment\" that is really HTML with a script inside." },
            { code: "div.innerHTML = comment", rows: [{ label: "every visitor's page", items: [B("c", "<img onerror=…>", "script RUNS", "dim")] }], result: "XSS: the attacker's code runs in every visitor's browser ✗", note: "Inserting it as HTML runs the script for everyone who views it." },
            { code: "<p>{comment}</p>   // React", rows: [{ label: "every visitor's page", items: [B("c", "<img onerror=…>", "shown as plain text", "hit")] }], result: "safe ✓", note: "React escapes text, so it shows up as harmless characters." },
            { code: "evil.com → POST yoursite.com/api/transfer", rows: [{ label: "request", items: [B("o", "Origin: evil.com"), B("k", "Cookie: session", "SameSite=Lax → not sent", "dim")] }], result: "CSRF blocked ✓", note: "<b>CSRF</b>: another site tries to use your cookie. SameSite cookies aren't sent cross-site, and an Origin check rejects it." },
          ],
        },
        understand: [
          { id: "auth-6-p1", kind: "match", q: "Match each attack to its main defence.", pairs: [["SQL injection", "Parameterized queries"], ["XSS", "Escape output + Content-Security-Policy"], ["CSRF", "SameSite cookies + CSRF tokens"], ["Brute force", "Rate limiting + lockout"], ["Leaked secrets", "Env vars / Key Vault"], ["Broken access control", "Server-side permission checks"]] },
          { id: "auth-6-p2", kind: "predict", q: "Passwords stored as plain text (bad already!). What does this query find?", code: `// body: { "email": "admin@site.com", "password": { "$ne": "x" } }\nconst user = await User.findOne({\n  email: req.body.email,\n  password: req.body.password,\n});`, options: ["Nobody", "The admin, without the right password", "An error", "Every user"], answer: 1, why: "{ $ne: \"x\" } means 'any password except x', so it matches. Check the type is a string, and compare hashes instead." },
          { id: "auth-6-p3", kind: "bug", code: "function Comment({ text }) {\n  return <div dangerouslySetInnerHTML={{ __html: text }} />;\n}", line: 2, why: "User text is inserted as raw HTML, so any script inside it runs (XSS). Render it as text, or sanitize it with DOMPurify first.", fix: "  return <div>{text}</div>;" },
        ],
        cards: [
          { q: "What is the OWASP Top 10?", a: "\"A list of the most critical web risks: broken access control, cryptographic failures, injection, insecure design, misconfiguration, vulnerable components, authentication failures, integrity failures, logging gaps and SSRF. I use it as a checklist.\"" },
          { q: "XSS vs CSRF?", a: "\"XSS runs the attacker's script inside your site, in the victim's browser. CSRF makes the victim's browser send an unwanted request to your site using their cookies. Escaping and CSP stop XSS; SameSite cookies, CSRF tokens and origin checks stop CSRF.\"" },
          { q: "How do you secure an Express API?", a: "\"HTTPS, helmet headers, strict CORS, input validation with zod or Joi, auth middleware with role and ownership checks, rate limiting, parameterized queries, secrets in env vars, least-privilege database users, logging and alerts, and regular dependency updates.\"" },
        ],
        quiz: [
          { q: "React's {text} in JSX is safe from XSS because…", a: ["It escapes text", "It encrypts it", "It deletes scripts from the database"], c: 0, why: "dangerouslySetInnerHTML is the exception." },
          { q: "SameSite cookies mainly defend against…", a: ["CSRF", "SQL injection", "DDoS"], c: 0, why: "Cookies aren't sent on cross-site requests." },
          { q: "{ \"$ne\": null } in a login body is…", a: ["NoSQL injection", "Normal JSON", "A JWT"], c: 0, why: "Validate types before querying." },
        ],
        challenges: [],
      },
    ],
  });
})();
