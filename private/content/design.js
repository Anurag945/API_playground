// System design: the interview framework, caching & load balancing, databases at scale, async & reliability,
// design a URL shortener, design a helpdesk at scale.
window.SUBJECTS = window.SUBJECTS || [];
(function () {
  const B = (id, label, sub, tone) => ({ id, label, sub, tone });

  window.SUBJECTS.push({
    id: "sd",
    name: "System Design",
    short: "Design",
    color: "#14b8a6",
    ink: "#17171f",
    runner: "none",
    blurb: "How to answer \"design X\" questions: requirements, estimates, caching, databases at scale, queues, and two full designs.",
    chapters: [
      // ------------------------------------------------------------ 1
      {
        id: "sd-1",
        title: "How to answer a design question",
        tldr: "Don't jump to boxes. Clarify requirements, estimate scale, define the API and data, sketch the design, then go deep on bottlenecks and trade-offs.",
        lesson: [
          ["The 6 steps (≈45 minutes)", "",
`1. Requirements   what must it do? how many users? how fast? (5 min)
2. Estimates      requests/sec, storage, read vs write ratio  (5 min)
3. API            the main endpoints                          (5 min)
4. Data model     tables/collections and keys                 (5 min)
5. High level     boxes: clients, LB, services, DB, cache     (10 min)
6. Deep dive      bottlenecks, scaling, failures, trade-offs  (15 min)`],
          ["Functional vs non-functional", "<b>Functional</b>: what it does (\"users can shorten a URL\"). <b>Non-functional</b>: how well it does it (latency under 100 ms, 99.9% availability, millions of users, security). Non-functional requirements drive the design.", ""],
          ["Back-of-the-envelope maths", "Rough numbers are enough.",
`1 day ≈ 86,400 s ≈ 100,000 s (round it!)
1 million requests/day  ≈ 12 per second
100 million/day         ≈ 1,200 per second  (peak ≈ 2–3×)
1 KB × 1 million rows   ≈ 1 GB`],
          ["Think out loud", "Interviewers grade your reasoning, not a perfect diagram. Say the trade-off every time you choose something: \"I'll use a cache here, which adds staleness, so I'll set a 60-second TTL.\"", ""],
        ],
        visual: {
          type: "boxes",
          title: "\"Design a URL shortener\": the first 10 minutes",
          steps: [
            { rows: [{ label: "whiteboard", items: [B("1", "Requirements", "shorten · redirect · 100M new URLs/month · fast redirects", "new")] }], note: "Ask first: what features, how many users, what matters most? Write the answers down." },
            { rows: [{ label: "whiteboard", items: [B("1", "Requirements"), B("2", "Estimates", "~40 writes/s · ~4,000 reads/s (100:1) · ~6 TB over 5 years", "new")] }], note: "Rough maths shows it's <b>read-heavy</b>, so caching will matter." },
            { rows: [{ label: "whiteboard", items: [B("1", "Requirements"), B("2", "Estimates"), B("3", "API", "POST /urls → code · GET /:code → 302", "new")] }], note: "Two endpoints. Keep it simple." },
            { rows: [{ label: "whiteboard", items: [B("1", "Requirements"), B("2", "Estimates"), B("3", "API"), B("4", "Data", "code (key) → longUrl, createdAt, owner", "new")] }], note: "A key-value shape: look up by code." },
            { rows: [{ label: "whiteboard", items: [B("1", "Requirements"), B("2", "Estimates"), B("3", "API"), B("4", "Data"), B("5", "High level", "client → LB → app → cache → DB", "new")] }], note: "Now draw the boxes." },
            { rows: [{ label: "whiteboard", items: [B("1", "Requirements", "", "hit"), B("2", "Estimates", "", "hit"), B("3", "API", "", "hit"), B("4", "Data", "", "hit"), B("5", "High level", "", "hit"), B("6", "Deep dive", "code generation · hot links · analytics", "new")] }], note: "Spend the remaining time on the hard parts and their trade-offs." },
          ],
        },
        understand: [
          { id: "sd-1-p1", kind: "arrange", q: "Put the steps of a design answer in order.", lines: ["Clarify the requirements", "Estimate the scale", "Define the API", "Design the data model", "Draw the high-level design", "Deep dive into bottlenecks and trade-offs"], why: "Understand the problem before solving it." },
          { id: "sd-1-p2", kind: "predict", q: "10 million requests per day is roughly how many per second?", code: "10,000,000 / 86,400", options: ["~12", "~115", "~1,150", "~11,500"], answer: 1, why: "10M / ~100k seconds ≈ 100. Precisely ≈ 116." },
          { id: "sd-1-p3", kind: "match", q: "Functional or non-functional?", pairs: [["Users can upload a photo", "Functional"], ["Pages load in under 200 ms", "Non-functional: latency"], ["Up 99.9% of the time", "Non-functional: availability"], ["Works for 10 million users", "Non-functional: scalability"], ["Data encrypted at rest", "Non-functional: security"]] },
        ],
        cards: [
          { q: "How do you start a system design interview?", a: "\"I clarify requirements before drawing anything: core features, number of users, read/write ratio, latency and availability targets. Then I do quick estimates, define the API and data model, sketch the high-level design, and spend most of the time on bottlenecks and trade-offs.\"" },
          { q: "Functional vs non-functional requirements?", a: "\"Functional is what the system does: shorten a URL, raise a ticket. Non-functional is how well it does it: latency, availability, scalability, consistency, security, cost. The non-functional ones shape the architecture.\"" },
          { q: "Why do back-of-the-envelope estimates?", a: "\"They tell me which parts are hard. 4,000 reads per second says caching matters; 6 TB says one server's disk won't do; 40 writes per second says a single primary database is fine.\"" },
        ],
        quiz: [
          { q: "What should you do first?", a: ["Draw boxes", "Clarify requirements", "Pick a database"], c: 1, why: "Know the problem first." },
          { q: "\"99.9% uptime\" is a…", a: ["functional requirement", "non-functional requirement"], c: 1, why: "It says how well, not what." },
          { q: "1 day is about…", a: ["10,000 seconds", "100,000 seconds", "1,000,000 seconds"], c: 1, why: "86,400 ≈ 10⁵." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 2
      {
        id: "sd-2",
        title: "Load balancers, caching and CDNs",
        tldr: "A load balancer spreads traffic across stateless servers, a cache keeps hot data in memory, and a CDN serves files from near the user.",
        lesson: [
          ["Load balancers", "They spread requests across servers using <b>round robin</b> (take turns) or <b>least connections</b> (pick the least busy). Health checks remove dead servers. Keep the servers <b>stateless</b> (sessions in Redis or tokens) so any server can take any request.", ""],
          ["Cache-aside (the most common pattern)", "Check the cache first. On a miss, read the database and put the result in the cache with a <b>TTL</b> (time to live).",
`async function getUser(id) {
  const cached = await redis.get("user:" + id);
  if (cached) return JSON.parse(cached);                          // hit: about 1 ms
  const user = await User.findById(id);                           // miss: about 30 ms
  await redis.set("user:" + id, JSON.stringify(user), "EX", 60);  // keep for 60 s
  return user;
}`],
          ["Keeping the cache honest", "<b>TTL</b>: entries expire on their own. <b>Invalidate on write</b>: delete the key when the data changes. <b>Eviction</b>: when memory is full, drop the least recently used entries (LRU). The hard part is <b>staleness</b>: decide how old is acceptable.", ""],
          ["CDN", "A Content Delivery Network (CloudFront, Azure Front Door, Vercel's edge) keeps copies of static files (images, JS, CSS) in cities around the world, so they load fast and don't touch your servers.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "c", label: "Client", icon: "browser", x: 8, y: 50, color: "#ffd23f" },
            { id: "app", label: "App server", icon: "server", x: 38, y: 50, color: "#2f6bff" },
            { id: "r", label: "Redis cache", sub: "in memory", icon: "bolt", x: 72, y: 18, color: "#ff3b5c" },
            { id: "db", label: "Database", sub: "on disk", icon: "db", x: 72, y: 82, color: "#00b37a" },
          ],
          edges: [["c", "app"], ["app", "r"], ["app", "db"]],
          steps: [
            { from: "c", to: "app", label: "GET /users/42", note: "A request for user 42." },
            { from: "app", to: "r", label: "user:42 ?", status: { r: "miss" }, note: "Check the cache first: a <b>miss</b>, because nobody has asked for it yet." },
            { from: "app", to: "db", label: "find user 42", status: { db: "~30 ms" }, note: "So read from the database (slower)…" },
            { from: "app", to: "r", label: "save · TTL 60s", status: { r: "user:42 stored" }, note: "…and put the result in the cache for 60 seconds." },
            { from: "c", to: "app", label: "GET /users/42 again", note: "Another request for the same user." },
            { from: "app", to: "r", label: "user:42 ?", status: { r: "HIT ~1 ms" }, color: "#14b8a6", note: "A <b>hit</b>: answered from memory, about 30× faster, without touching the database." },
            { from: "app", to: "r", label: "DEL user:42", status: { r: "deleted" }, color: "#ff3b5c", note: "When user 42 is updated, delete the cached copy (<b>invalidation</b>) so nobody reads stale data." },
          ],
        },
        understand: [
          { id: "sd-2-p1", kind: "arrange", q: "Order the cache-aside function.", lines: ["async function getUser(id) {", `  const cached = await redis.get("user:" + id);`, "  if (cached) return JSON.parse(cached);", "  const user = await User.findById(id);", `  await redis.set("user:" + id, JSON.stringify(user), "EX", 60);`, "  return user;", "}"], why: "Check the cache → return on hit → otherwise read the DB → fill the cache → return." },
          { id: "sd-2-p2", kind: "match", q: "Match each term to its meaning.", pairs: [["Cache hit", "Found in the cache"], ["TTL", "How long an entry lives"], ["Invalidation", "Delete a cached entry when data changes"], ["LRU eviction", "Drop the least recently used when full"], ["CDN", "Static files served near the user"], ["Round robin", "Servers take turns"]] },
          { id: "sd-2-p3", kind: "predict", q: "Your API is behind a load balancer with 3 servers. Sessions are stored in each server's memory. What goes wrong?", code: "// login hits server 1, the next request hits server 2", options: ["Nothing", "Users seem logged out when they land on another server", "The database crashes", "The CDN stops"], answer: 1, why: "Server 2 doesn't have the session. Fix: store sessions in Redis, or use tokens, so the servers are stateless." },
        ],
        cards: [
          { q: "Where would you add caching?", a: "\"At several layers: the browser and a CDN for static files, an application cache like Redis for hot reads (user profiles, product pages, computed dashboards), and database query caches. I'd pick a TTL from how stale the data may be, and invalidate on writes.\"" },
          { q: "What's the hardest part of caching?", a: "\"Invalidation and consistency: making sure users don't see stale data after an update. I usually do cache-aside with TTLs and delete the key on write, and accept a few seconds of staleness where that's fine.\"" },
          { q: "Round robin vs least connections?", a: "\"Round robin sends requests to servers in turn, which is simple and fine when requests are similar. Least connections sends each one to the server with the fewest active requests, which is better when some requests are slow.\"" },
        ],
        quiz: [
          { q: "A cache miss means…", a: ["the data was in the cache", "it wasn't, so go to the database", "the cache crashed"], c: 1, why: "Then you usually fill the cache." },
          { q: "Why keep app servers stateless?", a: ["So any server can handle any request", "To save code", "Redis needs it"], c: 0, why: "That's what makes scaling out possible." },
          { q: "A CDN is best for…", a: ["static files near users", "writing to the database", "background jobs"], c: 0, why: "Images, JS, CSS, videos." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 3
      {
        id: "sd-3",
        title: "Databases at scale",
        tldr: "Indexes make reads fast, replicas spread the reads, sharding splits data that's too big for one machine, and CAP explains the trade-offs.",
        lesson: [
          ["First: indexes", "Before adding machines, make sure queries use indexes. Most \"slow database\" problems are missing indexes.", ""],
          ["Replication", "One <b>primary</b> takes the writes and copies them to <b>read replicas</b>. Reads spread across the replicas. The catch is <b>replication lag</b>: a replica can be a moment behind, so read your own writes from the primary.", ""],
          ["Sharding", "When data or writes outgrow one machine, split rows across <b>shards</b> by a key, e.g. <code>hash(userId) % 4</code>. Choose the key so data and traffic spread evenly (avoid hot shards), and avoid queries that need every shard.", ""],
          ["CAP theorem", "When the network splits (a <b>P</b>artition), a distributed database must choose: stay <b>C</b>onsistent (refuse some requests) or stay <b>A</b>vailable (answer, maybe with stale data). Banking leans C; social feeds lean A.", ""],
          ["SQL or NoSQL at scale?", "SQL (PostgreSQL, MySQL): relations, JOINs and transactions; scale with replicas, partitioning and careful sharding. NoSQL (MongoDB, DynamoDB, Cassandra): flexible documents or key-value, built to shard horizontally; fewer JOINs.", ""],
        ],
        visual: {
          type: "flow",
          nodes: [
            { id: "app", label: "App servers", icon: "server", x: 10, y: 50, color: "#2f6bff" },
            { id: "pri", label: "Primary", sub: "writes", icon: "db", x: 44, y: 50, color: "#14b8a6" },
            { id: "r1", label: "Replica 1", sub: "reads", icon: "db", x: 80, y: 18, color: "#00b37a" },
            { id: "r2", label: "Replica 2", sub: "reads", icon: "db", x: 80, y: 82, color: "#00b37a" },
          ],
          edges: [["app", "pri"], ["pri", "r1"], ["pri", "r2"], ["app", "r1"], ["app", "r2"]],
          steps: [
            { from: "app", to: "pri", label: "UPDATE profile", note: "All <b>writes</b> go to the primary." },
            { from: "pri", to: "r1", label: "copy change", note: "The primary copies each change to the replicas…" },
            { from: "pri", to: "r2", label: "copy change", status: { r2: "50 ms behind" }, note: "…but copying takes a moment: <b>replication lag</b>." },
            { from: "app", to: "r1", label: "SELECT feed", note: "<b>Reads</b> spread across the replicas, so 2 replicas ≈ 2× the read capacity." },
            { from: "app", to: "r2", label: "SELECT my profile", bad: ["r2"], status: { r2: "old name!" }, note: "Danger: a user who just changed their name reads from a lagging replica and sees the <b>old</b> name." },
            { from: "app", to: "pri", label: "read-your-writes", color: "#14b8a6", status: { r2: "" }, note: "Fix: for a short time after a write, read that user's own data from the primary." },
          ],
        },
        understand: [
          { id: "sd-3-p1", kind: "match", q: "Match each technique to the problem it solves.", pairs: [["Index", "Slow lookups on a column"], ["Read replicas", "Too many reads for one server"], ["Sharding", "Data or writes too big for one server"], ["Caching", "The same hot data read again and again"], ["Read from primary after a write", "Seeing your own update immediately"]] },
          {
            id: "sd-3-p2", kind: "sim", q: "Simulation: your CRM database is struggling.",
            steps: [
              { short: "Slow page", q: "The pipeline page takes 4 seconds. CPU is fine. What do you check first?", options: [{ t: "Whether the query uses an index (EXPLAIN)", ok: true, why: "Missing indexes cause most slow queries, and the fix is cheap." }, { t: "Start sharding immediately", ok: false, why: "Sharding is complex and premature here." }] },
              { short: "Read load", q: "Indexes are fixed. Now 90% of the traffic is dashboard reads, and the database is busy.", options: [{ t: "Add read replicas (and cache the dashboard aggregates)", ok: true, why: "Spread the reads, and stop recomputing the same charts." }, { t: "Shard by deal id", ok: false, why: "Writes aren't the problem; reads are." }] },
              { short: "Lag", q: "A rep updates a deal and the page still shows the old stage.", options: [{ t: "Read-your-writes: read that user's fresh data from the primary", ok: true, why: "It avoids replication lag where it matters." }, { t: "Turn off replication", ok: false, why: "You'd lose the read scaling." }] },
              { short: "Huge growth", q: "Years later: 50 company branches, billions of activity records, and writes overload the primary.", options: [{ t: "Shard by branch (tenant) id", ok: true, why: "Each branch's data lives together, and load spreads across shards." }, { t: "A bigger single server forever", ok: false, why: "Vertical scaling has a ceiling." }] },
            ],
            finish: "Indexes → cache → replicas → sharding: the usual order, cheapest first.",
            why: "Interviewers love hearing that you fix things in this order.",
          },
          { id: "sd-3-p3", kind: "predict", q: "During a network partition, a bank's database refuses some writes rather than risk two different balances. It chose…", code: "// CAP: Consistency, Availability, Partition tolerance", options: ["Availability over consistency", "Consistency over availability", "Neither", "Both: CAP doesn't apply"], answer: 1, why: "Refusing requests keeps the data correct: CP. A social feed would rather answer with slightly stale data: AP." },
        ],
        cards: [
          { q: "Replication vs sharding?", a: "\"Replication copies the same data to several machines: more read capacity and failover, but writes still go to one primary. Sharding splits different data across machines, scaling writes and storage, but cross-shard queries and resharding get harder.\"" },
          { q: "Explain the CAP theorem.", a: "\"In a distributed system, network partitions will happen. During one you choose between consistency (every read sees the latest write, so some requests fail) and availability (every request gets an answer, maybe stale). Banking leans CP; feeds and carts lean AP.\"" },
          { q: "How do you choose a shard key?", a: "\"One that spreads data and traffic evenly and keeps related data together, like a tenant or user id. Avoid keys that create hot spots, such as a timestamp that sends all new writes to one shard.\"" },
        ],
        quiz: [
          { q: "Read replicas mainly help with…", a: ["more reads", "more writes", "smaller data"], c: 0, why: "Writes still go to the primary." },
          { q: "What's the usual order when a database gets slow?", a: ["shard → index → cache", "index → cache → replicas → shard", "buy servers → shard"], c: 1, why: "Cheapest fixes first." },
          { q: "Replication lag can cause…", a: ["users seeing slightly old data", "lost tables", "SQL errors"], c: 0, why: "Replicas trail the primary a little." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 4
      {
        id: "sd-4",
        title: "Queues, retries and staying up",
        tldr: "Do slow work later with queues, retry with backoff, make operations idempotent, rate-limit abusers, and stop calling services that are down.",
        lesson: [
          ["Message queues", "Put slow or unreliable work (emails, PDFs, image resizing, webhooks) on a queue (SQS, RabbitMQ, Azure Service Bus, BullMQ with Redis). Workers process it at their own pace. The API answers instantly, and traffic spikes are absorbed.", ""],
          ["Retries with exponential backoff", "When a call fails, retry after 1 s, then 2 s, 4 s, 8 s… plus a little randomness (<b>jitter</b>) so thousands of clients don't retry at the same moment. Give up after a few tries and move the message to a <b>dead-letter queue</b> for a human to look at.", ""],
          ["Idempotency", "Retries mean the same request may arrive twice. An <b>idempotent</b> operation is safe to repeat. For payments, the client sends an <code>Idempotency-Key</code>; the server stores it and returns the first result for repeats instead of charging twice.", ""],
          ["Rate limiting", "Limit each user or IP, e.g. 100 requests per minute, often with a <b>token bucket</b>: the bucket refills steadily, and each request takes a token; no tokens means 429 Too Many Requests.", ""],
          ["Circuit breakers and timeouts", "Always set timeouts. If a dependency keeps failing, a circuit breaker \"opens\" and fails fast for a while, instead of piling up waiting requests, then tests it again later.", ""],
        ],
        visual: {
          type: "boxes",
          title: "Token bucket: 5 tokens, refills 1 per second",
          steps: [
            { code: "bucket: 5 tokens", rows: [{ label: "bucket", items: [B("t1", "●"), B("t2", "●"), B("t3", "●"), B("t4", "●"), B("t5", "●")] }], note: "The bucket holds up to 5 tokens. Each request must take one." },
            { code: "3 requests arrive", rows: [{ label: "bucket", items: [B("t4", "●"), B("t5", "●")] }, { label: "requests", items: [B("r1", "req 1", "200 ✓", "new"), B("r2", "req 2", "200 ✓", "new"), B("r3", "req 3", "200 ✓", "new")] }], note: "Three requests take three tokens, and all are allowed." },
            { code: "3 more requests in the same second", rows: [{ label: "bucket", items: [] }, { label: "requests", items: [B("r4", "req 4", "200 ✓", "new"), B("r5", "req 5", "200 ✓", "new"), B("r6", "req 6", "429 ✗", "dim")] }], note: "Two more get the last tokens. Request 6 finds the bucket empty: <b>429 Too Many Requests</b>." },
            { code: "1 second later", rows: [{ label: "bucket", items: [B("t6", "●", "refilled", "new")] }], note: "One token refills each second, so short bursts are fine but sustained floods are capped." },
          ],
        },
        understand: [
          { id: "sd-4-p1", kind: "blank", code: "// exponential backoff: wait 1s, 2s, 4s, 8s…\nfor (let attempt = 0; attempt < 5; attempt++) {\n  try { return await callPaymentApi(); }\n  catch { await sleep(1000 * [[0]] ** attempt + Math.random() * [[1]]); }\n}\n// still failing → send the job to the [[2]] queue", blanks: [{ options: ["2", "1", "10"], answer: "2" }, { options: ["100", "0", "100000"], answer: "100" }, { options: ["dead-letter", "main", "fast"], answer: "dead-letter" }], why: "2 ** attempt doubles the wait each time, a little random jitter spreads retries out, and anything that keeps failing goes to a dead-letter queue." },
          { id: "sd-4-p2", kind: "predict", q: "The payment API timed out, the client retried, and both requests actually succeeded. With no idempotency key, what happened?", code: "POST /api/payments  { amount: 499 }   ← sent twice", options: ["The customer is charged once", "The customer is charged twice", "Both fail", "The database merges them"], answer: 1, why: "That's why payment APIs use an Idempotency-Key: the server spots the repeat and returns the first result." },
          { id: "sd-4-p3", kind: "match", q: "Match each pattern to its job.", pairs: [["Message queue", "Do slow work later, absorb spikes"], ["Exponential backoff", "Wait longer between each retry"], ["Idempotency key", "A repeated request won't double-charge"], ["Rate limiting", "Cap requests per user (429)"], ["Circuit breaker", "Fail fast while a service is down"], ["Dead-letter queue", "Park messages that keep failing"]] },
        ],
        cards: [
          { q: "When would you use a message queue?", a: "\"For work that's slow, unreliable or doesn't need an instant answer: emails, PDFs, image processing, webhooks, analytics. The API responds immediately, workers scale independently, spikes are buffered, and failed jobs can be retried.\"" },
          { q: "What is idempotency, and why does it matter?", a: "\"An operation is idempotent if doing it twice has the same effect as doing it once. Networks cause retries, so creates and payments should accept an idempotency key that the server remembers, preventing duplicates.\"" },
          { q: "How do you rate-limit an API?", a: "\"A token bucket or sliding window per user or IP, stored in Redis so all servers share the counts, returning 429 with a Retry-After header. Login and expensive endpoints get stricter limits.\"" },
        ],
        quiz: [
          { q: "429 means…", a: ["Too Many Requests", "Not Found", "Server Error"], c: 0, why: "The rate limit was hit." },
          { q: "Why add jitter to retries?", a: ["So clients don't all retry at the same instant", "To make retries faster", "It's required by HTTP"], c: 0, why: "It avoids a thundering herd." },
          { q: "GET /users/5 is naturally…", a: ["idempotent", "not idempotent"], c: 0, why: "Reading twice changes nothing." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 5
      {
        id: "sd-5",
        title: "Design: a URL shortener",
        tldr: "Short codes in base62, a key-value store, heavy caching for redirects, and analytics recorded asynchronously.",
        lesson: [
          ["Requirements", "Shorten a long URL to a 7-character code; redirect quickly; optional expiry and click analytics. Scale: 100M new URLs a month, and about 100 reads for every write.", ""],
          ["Making the code", "<b>Base62</b> (a–z, A–Z, 0–9): 62⁷ ≈ 3.5 trillion codes. Options: encode an ever-increasing id from a counter or ID service (no collisions), or generate random codes and retry on the rare collision.", ""],
          ["Storage and reads", "The data is a key-value lookup (code → long URL), so DynamoDB, Cassandra, MongoDB or a SQL table with a primary key all work. Reads dominate, so cache the hot codes in Redis, and the database barely notices popular links.", ""],
          ["Redirect: 301 or 302?", "<b>301</b> (permanent): browsers cache it, so it's fast, but you won't see repeat clicks. <b>302</b> (temporary): every click hits you, so you can count them. Analytics needs 302.", ""],
          ["Analytics without slowing redirects", "Don't write a database row on every click in the redirect path. Push a click event to a queue or stream, and let workers aggregate it later.", ""],
        ],
        visual: {
          type: "flow",
          ratio: 0.6,
          nodes: [
            { id: "c", label: "Browser", icon: "browser", x: 7, y: 50, color: "#ffd23f" },
            { id: "lb", label: "Load balancer", icon: "split", x: 26, y: 50, color: "#5b5b6b" },
            { id: "app", label: "App servers", icon: "server", x: 48, y: 50, color: "#2f6bff" },
            { id: "cache", label: "Redis", sub: "hot codes", icon: "bolt", x: 72, y: 16, color: "#ff3b5c" },
            { id: "db", label: "Key-value DB", sub: "code → URL", icon: "db", x: 72, y: 84, color: "#00b37a" },
            { id: "q", label: "Click queue", icon: "queue", x: 93, y: 50, color: "#14b8a6" },
          ],
          edges: [["c", "lb"], ["lb", "app"], ["app", "cache"], ["app", "db"], ["app", "q"]],
          steps: [
            { from: "c", to: "lb", label: "POST /urls", note: "Create: the client sends the long URL." },
            { from: "app", to: "db", label: "save aZ3x9Qk → URL", note: "The app makes a 7-character base62 code and saves code → long URL." },
            { from: "c", to: "lb", label: "GET /aZ3x9Qk", note: "Later, someone clicks the short link." },
            { from: "app", to: "cache", label: "aZ3x9Qk ?", status: { cache: "HIT" }, color: "#14b8a6", note: "Popular codes are in Redis, so the lookup takes about 1 ms. Misses fall back to the database and fill the cache." },
            { from: "app", to: "q", label: "click event", note: "The click is pushed to a queue, not written to the database in the hot path." },
            { from: "lb", to: "c", label: "302 → long URL", color: "#00b37a", note: "A 302 redirect goes back through the load balancer to the browser. Every click comes back to us, so it can be counted." },
          ],
        },
        understand: [
          { id: "sd-5-p1", kind: "predict", q: "How many unique 7-character base62 codes exist?", code: "62 ** 7", options: ["about 3.5 million", "about 3.5 billion", "about 3.5 trillion", "exactly 434"], answer: 2, why: "62⁷ ≈ 3.52 × 10¹², enough for centuries at 100M a month." },
          {
            id: "sd-5-p2", kind: "sim", q: "Simulation: design the URL shortener.",
            steps: [
              { short: "Codes", q: "How do you generate short codes?", options: [{ t: "Base62-encode a unique id from a counter or ID service", ok: true, why: "Short and collision-free (random codes with a collision check also work)." }, { t: "Use the full MD5 of the URL", ok: false, why: "32 characters isn't short." }] },
              { short: "Store", q: "Which storage fits code → URL lookups at huge scale?", options: [{ t: "A key-value / NoSQL store, or a SQL table keyed by code", ok: true, why: "It's a primary-key lookup, and these all shard well." }, { t: "A spreadsheet", ok: false, why: "No." }] },
              { short: "Reads", q: "100 reads per write, and some links go viral. What protects the database?", options: [{ t: "Cache hot codes in Redis, plus a CDN or edge in front", ok: true, why: "Most redirects never reach the database." }, { t: "More database writes", ok: false, why: "The load is reads." }] },
              { short: "Redirect", q: "The product team wants click analytics. Which redirect?", options: [{ t: "302 (temporary)", ok: true, why: "Each click comes back to the service and can be counted." }, { t: "301 (permanent)", ok: false, why: "Browsers cache it and skip you on repeat clicks." }] },
              { short: "Analytics", q: "How do you record clicks without slowing redirects?", options: [{ t: "Push events to a queue or stream and aggregate them in workers", ok: true, why: "The redirect stays fast, and analytics scales on its own." }, { t: "An UPDATE in the redirect handler for every click", ok: false, why: "That adds latency and write load on the hottest path." }] },
            ],
            finish: "That's a complete, defensible design. Practise drawing it in 10 minutes.",
            why: "This is one of the most common design questions.",
          },
          { id: "sd-5-p3", kind: "match", q: "Match each decision to its reason.", pairs: [["Base62 codes", "Short, URL-safe characters"], ["Redis cache", "Read-heavy traffic and viral links"], ["302 redirect", "Count every click"], ["Click queue", "Keep redirects fast"], ["Key-value store", "Simple lookup by code that shards easily"]] },
        ],
        cards: [
          { q: "Design a URL shortener. Give the 60-second version.", a: "\"POST /urls creates a 7-character base62 code from a unique id; GET /:code redirects. It's stored as a key-value pair, read-heavy, so popular codes are cached in Redis behind a load balancer and stateless app servers. I use 302 redirects so clicks can be counted, with click events going to a queue that workers aggregate. Add rate limiting on creation, and custom aliases with a uniqueness check.\"" },
          { q: "How do you avoid code collisions?", a: "\"Encode a unique, increasing id (from a database sequence or an ID service like Snowflake) in base62, so there are no collisions by construction. If codes must be random, insert with a uniqueness constraint and retry on the rare conflict.\"" },
          { q: "301 vs 302?", a: "\"301 is permanent, so browsers cache it: fast and cheap, but repeat clicks are invisible. 302 is temporary, so every click comes back, which analytics needs.\"" },
        ],
        quiz: [
          { q: "This system is…", a: ["write-heavy", "read-heavy"], c: 1, why: "About 100 redirects per new URL." },
          { q: "Why not write each click straight to the database inside the redirect?", a: ["It slows the hottest path", "It's illegal", "Databases can't count"], c: 0, why: "Do it asynchronously." },
          { q: "Base62 uses…", a: ["a–z, A–Z, 0–9", "only digits", "emoji"], c: 0, why: "62 URL-safe characters." },
        ],
        challenges: [],
      },
      // ------------------------------------------------------------ 6
      {
        id: "sd-6",
        title: "Design: a helpdesk at scale",
        tldr: "Your helpdesk for 500 institutes: multi-tenant data, SLA timers on a scheduler, notifications on a queue, search, real-time updates and an audit trail.",
        lesson: [
          ["Requirements", "Raise, assign and resolve tickets; SLA timers per priority with escalation; notifications (email, in-app); roles; search; dashboards; audit. Scale: 500 institutes, 200k users, about 50k new tickets a day.", ""],
          ["Multi-tenant data", "Every table gets a <code>tenant_id</code> (the institute), and every query filters by it. Index (tenant_id, status, priority). Big customers can later move to their own shard.", ""],
          ["SLA timers that scale", "A cron job scanning <i>every</i> ticket every 5 minutes gets slow at millions of tickets. Instead, when a ticket is created, schedule a <b>delayed job</b> for its deadline (a delayed queue, or a scheduler table indexed by due time); when it fires, check and escalate. Use a lock so it runs exactly once.", ""],
          ["Notifications, search, real time", "Events (TicketCreated, Escalated) go on a queue, and a notification service sends email and push. Copy tickets into a search engine (OpenSearch/Elasticsearch) for full-text search. Push live updates to agents over WebSockets.", ""],
          ["Audit and reporting", "Append-only <b>ticket_events</b> (who, what, old → new, when) give you the audit trail, and they feed analytics. Dashboards read pre-aggregated tables, not raw tickets.", ""],
        ],
        visual: {
          type: "flow",
          ratio: 0.62,
          nodes: [
            { id: "u", label: "Faculty / agents", icon: "user", x: 7, y: 50, color: "#ffd23f" },
            { id: "api", label: "Ticket API", sub: "tenant-aware", icon: "server", x: 30, y: 50, color: "#2f6bff" },
            { id: "db", label: "Tickets DB", sub: "tenant_id indexed", icon: "db", x: 56, y: 84, color: "#00b37a" },
            { id: "sch", label: "SLA scheduler", sub: "delayed jobs", icon: "gear", x: 56, y: 16, color: "#ff7a1a" },
            { id: "q", label: "Event queue", icon: "queue", x: 80, y: 50, color: "#14b8a6" },
            { id: "n", label: "Notify", sub: "email · push", icon: "file", x: 95, y: 16, color: "#ff5d8f" },
            { id: "s", label: "Search", sub: "OpenSearch", icon: "globe", x: 95, y: 84, color: "#a3e635" },
          ],
          edges: [["u", "api"], ["api", "db"], ["api", "sch"], ["api", "q"], ["sch", "q"], ["q", "n"], ["q", "s"]],
          steps: [
            { from: "u", to: "api", label: "create ticket", note: "A faculty member at institute #212 raises a ticket. The API checks their role and tenant." },
            { from: "api", to: "db", label: "INSERT (tenant 212)", note: "It's saved with tenant_id = 212, so every query stays inside that institute." },
            { from: "api", to: "sch", label: "due at 14:30", note: "Instead of scanning everything every 5 minutes, schedule ONE delayed job for this ticket's SLA deadline." },
            { from: "api", to: "q", label: "TicketCreated", note: "Publish an event…" },
            { from: "q", to: "n", label: "email the agent", note: "…the notification service emails and pushes to the assigned agent…" },
            { from: "q", to: "s", label: "index for search", note: "…and the search service indexes it for full-text search." },
            { from: "sch", to: "q", label: "14:30 · Escalated", status: { sch: "fired once (locked)" }, color: "#ff7a1a", note: "At 14:30 the job fires. If the ticket is still unanswered, it escalates and publishes an event. A lock makes sure it fires exactly once." },
          ],
        },
        understand: [
          {
            id: "sd-6-p1", kind: "sim", q: "Simulation: scale your helpdesk to 500 institutes.",
            steps: [
              { short: "Tenants", q: "How do you keep each institute's data separate in a shared system?", options: [{ t: "A tenant_id on every row, filtered in every query (enforced in one data layer)", ok: true, why: "It's simple, it scales, and big tenants can move to their own shard later." }, { t: "Trust the frontend to only ask for its own tickets", ok: false, why: "Never: that's IDOR across institutes." }] },
              { short: "SLA timers", q: "Scanning 5 million open tickets every 5 minutes is too slow. What instead?", options: [{ t: "Schedule a delayed job per ticket at its deadline (with a lock)", ok: true, why: "Work happens only when a deadline arrives, and the lock stops duplicates." }, { t: "Scan every minute instead", ok: false, why: "That's 5× the load for the same work." }] },
              { short: "Notify", q: "Sending emails inside the create-ticket request makes it slow and fragile.", options: [{ t: "Publish an event; a notification worker sends emails with retries", ok: true, why: "Fast API, retries, and an email outage doesn't break ticket creation." }, { t: "Remove notifications", ok: false, why: "Users need them." }] },
              { short: "Search", q: "Agents want \"find tickets mentioning projector at my institute\".", options: [{ t: "Index tickets into OpenSearch/Elasticsearch, filtered by tenant", ok: true, why: "Built for full-text search and relevance." }, { t: "LIKE '%projector%' on the main table", ok: false, why: "That's a full scan on every search at this scale." }] },
              { short: "Dashboards", q: "Admins want SLA compliance charts per month.", options: [{ t: "Aggregate ticket events into summary tables in the background", ok: true, why: "Charts read small, pre-computed data." }, { t: "Compute it from all tickets on every page load", ok: false, why: "Slow, and it hammers the database." }] },
            ],
            finish: "You've just scaled your own project, and that's a great story for an interview.",
            why: "Saying \"I built this for one institute; here's how I'd take it to 500\" is a strong answer.",
          },
          { id: "sd-6-p2", kind: "match", q: "Match each component to its job.", pairs: [["tenant_id", "Keep institutes' data separate"], ["Delayed job / scheduler", "Fire exactly at an SLA deadline"], ["Event queue", "Decouple notifications and indexing"], ["OpenSearch", "Full-text ticket search"], ["WebSockets", "Live updates to agents"], ["ticket_events table", "Audit trail and analytics"]] },
          { id: "sd-6-p3", kind: "predict", q: "Your 5-minute cron runs on 3 app servers after scaling. What happens to escalations?", code: "// node-cron / cron inside each server", options: ["Each ticket escalates once", "Tickets may escalate 3 times and send 3 emails", "Escalations stop", "The database merges them"], answer: 1, why: "Every instance runs the job. Use one scheduler, a distributed lock, or idempotent escalation (escalate only if it hasn't been already)." },
        ],
        cards: [
          { q: "How would you scale your helpdesk to 500 institutes?", a: "\"Make it multi-tenant with a tenant_id everywhere and indexes on (tenant_id, status, priority). Use stateless API servers behind a load balancer, replace the scan-everything cron with per-ticket delayed jobs and a lock, publish events to a queue for notifications and search indexing, use OpenSearch for search and WebSockets for live updates, and keep an append-only events table for audit and pre-aggregated dashboards.\"" },
          { q: "How do you make sure a scheduled job runs only once across servers?", a: "\"Run it in one dedicated scheduler or worker, or take a distributed lock (for example a Redis SET NX with expiry) before processing, and make the action idempotent so a duplicate run does nothing.\"" },
          { q: "What would you monitor in production?", a: "\"Request rate, error rate and latency (p95/p99) per endpoint; queue depth and job failures; SLA breach counts; database slow queries; and alerts on all of these. Logs carry a correlation id so one ticket's journey can be traced.\"" },
        ],
        quiz: [
          { q: "Why a tenant_id on every table?", a: ["To keep each institute's data separate", "For faster typing", "It's required by SQL"], c: 0, why: "Multi-tenancy." },
          { q: "Why move notifications to a queue?", a: ["To keep ticket creation fast and reliable", "Emails need queues by law", "To store tickets"], c: 0, why: "Decouple the slow, flaky work." },
          { q: "What's best for full-text ticket search at scale?", a: ["LIKE '%word%'", "A search engine like OpenSearch", "A bigger CPU"], c: 1, why: "It's built for relevance and speed." },
        ],
        challenges: [],
      },
    ],
  });
})();
