// A small in-browser copy of Express, so challenge code can run without a real server.
// Supports: express(), express.json(), app.use/get/post/put/patch/delete, app.listen,
// req.params / req.query / req.body / req.headers, res.status / json / send / sendStatus, next().
// Tests call:  await request("GET", "/books/1", { body, headers })  ->  { status, body }
(function () {
  const apps = [];

  function compile(path, prefix) {
    const keys = [];
    const src = path
      .replace(/\/+$/, "")
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/:(\w+)/g, (_, k) => (keys.push(k), "([^/]+)"));
    const re = new RegExp("^" + src + (prefix ? "(?:/.*)?$" : "/?$"));
    return (p) => {
      const m = re.exec(p);
      if (!m) return null;
      const params = {};
      keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
      return params;
    };
  }

  function express() {
    const layers = [];
    const app = {
      _layers: layers,
      use(path, ...fns) {
        if (typeof path === "function") fns.unshift(path), (path = "/");
        const match = path === "/" ? () => ({}) : compile(path, true);
        fns.flat().forEach((fn) => layers.push({ method: null, match, fn }));
        return app;
      },
      listen(port, cb) {
        if (typeof cb === "function") cb();
        return app;
      },
    };
    ["get", "post", "put", "patch", "delete"].forEach((m) => {
      app[m] = (path, ...fns) => {
        if (typeof path !== "string") throw new Error(`app.${m}() needs a path first, like app.${m}("/books", ...)`);
        const match = compile(path, false);
        fns.flat().forEach((fn) => {
          if (typeof fn !== "function") throw new Error(`app.${m}("${path}", ...) needs a function (req, res) => { ... }`);
          layers.push({ method: m.toUpperCase(), match, fn });
        });
        return app;
      };
    });
    apps.push(app);
    return app;
  }
  express.json = () => {
    const fn = (req, res, next) => {
      req.body = req._raw === undefined ? {} : req._raw;
      next();
    };
    fn._json = true;
    return fn;
  };
  express.Router = () => express();

  async function handle(app, req, res) {
    let i = 0;
    const layers = app._layers;
    async function next(err) {
      if (res._done) return;
      while (i < layers.length) {
        const L = layers[i++];
        if (L.method && L.method !== req.method) continue;
        const params = L.match(req.path);
        if (!params) continue;
        if (L.method) req.params = params;
        const isErr = L.fn.length === 4;
        if (err ? !isErr : isErr) continue;
        // remember the promise from next() so we wait for later (async) routes too
        let pending = null;
        const nx = (e) => (pending = next(e));
        try {
          if (err) await L.fn(err, req, res, nx);
          else await L.fn(req, res, nx);
        } catch (e) {
          pending = next(e);
        }
        if (pending) await pending;
        return;
      }
      if (res._done) return;
      if (err) {
        res._crash = err;
        res.statusCode = 500;
        res.body = { error: "Server crashed: " + (err && err.message) };
      } else {
        res.statusCode = 404;
        res.body = `Cannot ${req.method} ${req.path}`;
      }
      res._done = true;
    }
    await next();
  }

  self.express = express;
  self.require = (name) => {
    if (name === "express") return express;
    if (name === "mongoose" && self.mongoose) return self.mongoose;
    throw new Error(`require("${name}") is not available in this practice box`);
  };

  self.request = async function (method, url, opts = {}) {
    const app = apps[apps.length - 1];
    if (!app) throw new Error("No app found. Did you write const app = express(); ?");
    const u = new URL(url, "http://localhost");
    const headers = {};
    Object.entries(opts.headers || {}).forEach(([k, v]) => (headers[k.toLowerCase()] = v));
    const req = {
      method: method.toUpperCase(),
      url: u.pathname + u.search,
      originalUrl: u.pathname + u.search,
      path: u.pathname,
      params: {},
      query: Object.fromEntries(u.searchParams),
      headers,
      get: (h) => headers[h.toLowerCase()],
      body: undefined,
      _raw: opts.body === undefined ? undefined : JSON.parse(JSON.stringify(opts.body)),
    };
    const res = {
      statusCode: 200,
      body: undefined,
      _done: false,
      headersSent: false,
      status(c) {
        res.statusCode = c;
        return res;
      },
      json(data) {
        if (res._done) throw new Error("You sent two responses for one request. Add 'return' before res.json(...)");
        res.body = data === undefined ? undefined : JSON.parse(JSON.stringify(data));
        res._done = res.headersSent = true;
        return res;
      },
      send(data) {
        return res.json(data);
      },
      sendStatus(c) {
        res.statusCode = c;
        return res.json(String(c));
      },
      set() {
        return res;
      },
    };
    await handle(app, req, res);
    if (!res._done) {
      throw new Error(`${req.method} ${req.url} never got a response. Every route must end with res.json(...), or call next().`);
    }
    if (res._crash) console.log("Server error:", res._crash.message);
    return { status: res.statusCode, body: res.body };
  };
})();
