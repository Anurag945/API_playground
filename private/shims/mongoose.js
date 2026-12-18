// A small in-browser copy of Mongoose + MongoDB, so challenge code can run without a database.
// Supports: Schema (type, required, default, min, max, enum, trim), mongoose.model,
// find / findOne / findById / countDocuments with sort, limit, skip, select,
// create / insertMany / updateOne / updateMany / findOneAndUpdate / findByIdAndUpdate,
// deleteOne / deleteMany / findOneAndDelete / findByIdAndDelete,
// operators $eq $ne $gt $gte $lt $lte $in $nin $exists $regex $or $and,
// updates $set $inc $push $pull $unset.
(function () {
  const store = {};
  let counter = 0;
  const newId = () => (Date.now().toString(16) + (counter++).toString(16).padStart(8, "0")).padStart(24, "0").slice(-24);
  const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
  const getPath = (doc, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), doc);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const eqv = (v, x) => (Array.isArray(v) && !Array.isArray(x) ? v.some((y) => same(y, x)) : same(v, x));
  const isOps = (c) => c && typeof c === "object" && !Array.isArray(c) && !(c instanceof RegExp) && Object.keys(c).some((k) => k[0] === "$");

  function test(v, cond) {
    if (cond instanceof RegExp) return typeof v === "string" && cond.test(v);
    if (!isOps(cond)) return eqv(v, cond);
    return Object.entries(cond).every(([op, x]) => {
      switch (op) {
        case "$eq": return eqv(v, x);
        case "$ne": return !eqv(v, x);
        case "$gt": return v != null && v > x;
        case "$gte": return v != null && v >= x;
        case "$lt": return v != null && v < x;
        case "$lte": return v != null && v <= x;
        case "$in": if (!Array.isArray(x)) throw new Error("$in needs an array, like { $in: [\"BCA\", \"BSc\"] }"); return x.some((y) => eqv(v, y));
        case "$nin": if (!Array.isArray(x)) throw new Error("$nin needs an array"); return !x.some((y) => eqv(v, y));
        case "$exists": return (v !== undefined) === !!x;
        case "$regex": return typeof v === "string" && new RegExp(x, cond.$options || "").test(v);
        case "$options": return true;
        default: throw new Error(`Unknown query operator ${op}`);
      }
    });
  }
  function matches(doc, filter = {}) {
    return Object.entries(filter || {}).every(([k, c]) => {
      if (k === "$or") return c.some((f) => matches(doc, f));
      if (k === "$and") return c.every((f) => matches(doc, f));
      if (k === "$nor") return !c.some((f) => matches(doc, f));
      if (k[0] === "$") throw new Error(`Unknown query operator ${k}`);
      return test(getPath(doc, k), c);
    });
  }
  function setPath(doc, path, val) {
    const keys = path.split(".");
    let o = doc;
    keys.slice(0, -1).forEach((k) => (o = o[k] = o[k] && typeof o[k] === "object" ? o[k] : {}));
    o[keys[keys.length - 1]] = val;
  }
  function applyUpdate(doc, update) {
    const ops = Object.keys(update).some((k) => k[0] === "$") ? update : { $set: update };
    for (const [op, fields] of Object.entries(ops)) {
      for (const [k, v] of Object.entries(fields)) {
        if (op === "$set") setPath(doc, k, clone(v));
        else if (op === "$inc") setPath(doc, k, (getPath(doc, k) || 0) + v);
        else if (op === "$push") { const a = getPath(doc, k) || []; a.push(clone(v)); setPath(doc, k, a); }
        else if (op === "$pull") setPath(doc, k, (getPath(doc, k) || []).filter((y) => !eqv(y, v)));
        else if (op === "$unset") delete doc[k];
        else throw new Error(`Unknown update operator ${op}`);
      }
    }
  }

  class Schema {
    constructor(def = {}, opts = {}) {
      this.def = {};
      for (const [k, d] of Object.entries(def)) {
        this.def[k] = typeof d === "function" ? { type: d } : Array.isArray(d) ? { type: Array } : d && d.type ? d : { type: d };
      }
      this.opts = opts;
    }
  }
  Schema.Types = { ObjectId: String, Mixed: Object };

  function validate(name, schema, data) {
    const out = { _id: data._id || newId() };
    const errs = [];
    for (const [k, d] of Object.entries(schema.def)) {
      let v = data[k];
      if (v === undefined && "default" in d) v = typeof d.default === "function" ? d.default() : clone(d.default);
      const req = Array.isArray(d.required) ? d.required[0] : d.required;
      if (req && (v === undefined || v === null || v === "")) {
        errs.push(Array.isArray(d.required) ? d.required[1] : `Path \`${k}\` is required.`);
        continue;
      }
      if (v === undefined || v === null) continue;
      if (d.type === Number) {
        const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
        if (typeof n !== "number" || isNaN(n)) { errs.push(`Cast to Number failed for value "${v}" at path "${k}"`); continue; }
        v = n;
      } else if (d.type === String) {
        if (typeof v === "object") { errs.push(`Cast to String failed at path "${k}"`); continue; }
        v = String(v);
        if (d.trim) v = v.trim();
        if (d.lowercase) v = v.toLowerCase();
      } else if (d.type === Boolean) {
        if (typeof v !== "boolean") { errs.push(`Cast to Boolean failed for value "${v}" at path "${k}"`); continue; }
      } else if (d.type === Date) {
        v = new Date(v).toISOString();
      }
      const min = Array.isArray(d.min) ? d.min[0] : d.min;
      const max = Array.isArray(d.max) ? d.max[0] : d.max;
      if (min !== undefined && v < min) { errs.push(Array.isArray(d.min) ? d.min[1] : `Path \`${k}\` (${v}) is less than minimum allowed value (${min}).`); continue; }
      if (max !== undefined && v > max) { errs.push(Array.isArray(d.max) ? d.max[1] : `Path \`${k}\` (${v}) is more than maximum allowed value (${max}).`); continue; }
      if (d.enum && !d.enum.includes(v)) { errs.push(`\`${v}\` is not a valid enum value for path \`${k}\`.`); continue; }
      out[k] = clone(v);
    }
    if (errs.length) {
      const e = new Error(`${name} validation failed: ${errs.join(", ")}`);
      e.name = "ValidationError";
      throw e;
    }
    if (schema.opts.timestamps) out.createdAt = out.updatedAt = new Date().toISOString();
    return out;
  }

  class Query {
    constructor(coll, kind, filter) {
      this.coll = coll;
      this.kind = kind;
      this.filter = filter || {};
      this._sort = null;
      this._limit = 0;
      this._skip = 0;
      this._select = null;
    }
    sort(s) {
      if (typeof s === "string") {
        const o = {};
        s.split(/\s+/).filter(Boolean).forEach((k) => (k[0] === "-" ? (o[k.slice(1)] = -1) : (o[k] = 1)));
        s = o;
      }
      this._sort = s;
      return this;
    }
    limit(n) { this._limit = n; return this; }
    skip(n) { this._skip = n; return this; }
    select(p) {
      if (typeof p === "string") {
        const o = {};
        p.split(/\s+/).filter(Boolean).forEach((k) => (k[0] === "-" ? (o[k.slice(1)] = 0) : (o[k] = 1)));
        p = o;
      }
      this._select = p;
      return this;
    }
    lean() { return this; }
    populate() { return this; }
    async exec() {
      let list = (store[this.coll] || []).filter((d) => matches(d, this.filter));
      if (this.kind === "count") return list.length;
      if (this._sort) {
        const keys = Object.entries(this._sort);
        list = [...list].sort((a, b) => {
          for (const [k, dir] of keys) {
            const x = getPath(a, k), y = getPath(b, k);
            if (x !== y) return (x > y ? 1 : -1) * (dir === -1 || dir === "desc" || dir === "descending" ? -1 : 1);
          }
          return 0;
        });
      }
      if (this._skip) list = list.slice(this._skip);
      if (this._limit) list = list.slice(0, this._limit);
      if (this._select) {
        const sel = this._select;
        const incl = Object.entries(sel).filter(([k, v]) => v && k !== "_id").map(([k]) => k);
        list = list.map((d) => {
          let o;
          if (incl.length) {
            o = {};
            if (sel._id !== 0 && sel._id !== false) o._id = d._id;
            incl.forEach((k) => d[k] !== undefined && (o[k] = d[k]));
          } else {
            o = { ...d };
            Object.entries(sel).forEach(([k, v]) => !v && delete o[k]);
          }
          return o;
        });
      }
      list = clone(list);
      return this.kind === "findOne" ? list[0] ?? null : list;
    }
    then(ok, fail) { return this.exec().then(ok, fail); }
    catch(fail) { return this.exec().catch(fail); }
  }

  const models = {};
  function model(name, schema) {
    if (!schema) {
      if (models[name]) return models[name];
      throw new Error(`Model "${name}" doesn't exist yet. Create it with mongoose.model("${name}", someSchema)`);
    }
    if (!(schema instanceof Schema)) throw new Error("mongoose.model needs a Schema: new mongoose.Schema({ ... })");
    const coll = name.toLowerCase() + "s";
    store[coll] = store[coll] || [];
    const all = () => store[coll];
    const first = (f) => all().find((d) => matches(d, f));
    const M = {
      modelName: name,
      schema,
      find: (f, proj) => { const q = new Query(coll, "find", f); return proj ? q.select(proj) : q; },
      findOne: (f, proj) => { const q = new Query(coll, "findOne", f); return proj ? q.select(proj) : q; },
      findById: (id) => new Query(coll, "findOne", { _id: String(id) }),
      countDocuments: (f) => new Query(coll, "count", f),
      async create(data) {
        if (Array.isArray(data)) return Promise.all(data.map((d) => M.create(d)));
        const doc = validate(name, schema, data || {});
        all().push(doc);
        return clone(doc);
      },
      async insertMany(list) {
        const docs = list.map((d) => validate(name, schema, d));
        all().push(...docs);
        return clone(docs);
      },
      async updateOne(f, u) {
        const d = first(f);
        if (d) applyUpdate(d, u);
        return { acknowledged: true, matchedCount: d ? 1 : 0, modifiedCount: d ? 1 : 0 };
      },
      async updateMany(f, u) {
        const ds = all().filter((d) => matches(d, f));
        ds.forEach((d) => applyUpdate(d, u));
        return { acknowledged: true, matchedCount: ds.length, modifiedCount: ds.length };
      },
      async findOneAndUpdate(f, u, opts = {}) {
        const d = first(f);
        if (!d) return null;
        const before = clone(d);
        applyUpdate(d, u);
        return opts.new || opts.returnDocument === "after" ? clone(d) : before;
      },
      findByIdAndUpdate: (id, u, opts) => M.findOneAndUpdate({ _id: String(id) }, u, opts),
      async deleteOne(f) {
        const i = all().findIndex((d) => matches(d, f));
        if (i !== -1) all().splice(i, 1);
        return { acknowledged: true, deletedCount: i === -1 ? 0 : 1 };
      },
      async deleteMany(f) {
        const before = all().length;
        store[coll] = all().filter((d) => !matches(d, f));
        return { acknowledged: true, deletedCount: before - store[coll].length };
      },
      async findOneAndDelete(f) {
        const i = all().findIndex((d) => matches(d, f));
        return i === -1 ? null : clone(all().splice(i, 1)[0]);
      },
      findByIdAndDelete: (id) => M.findOneAndDelete({ _id: String(id) }),
    };
    models[name] = M;
    return M;
  }

  self.mongoose = {
    Schema,
    model,
    models,
    Types: { ObjectId: String },
    connect: async () => {
      console.log("(practice box) pretend-connected to MongoDB");
      return self.mongoose;
    },
    connection: { readyState: 1 },
    _store: store,
    _clear() {
      Object.keys(store).forEach((k) => (store[k] = []));
    },
  };
})();
