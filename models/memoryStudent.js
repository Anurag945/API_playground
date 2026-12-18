// A tiny FAKE of the Mongoose Student model that keeps data in an array.
// Used when no MONGODB_URI is set, so the site still works without a database.
// It has the same methods server.js uses, so the route code is identical.

let docs = [];

const copy = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const matches = (doc, filter = {}) => Object.entries(filter).every(([k, v]) => doc[k] === v);

class Query {
  constructor(filter, single) {
    this.filter = filter;
    this.single = single;
    this.sortBy = null;
  }
  sort(by) {
    this.sortBy = by;
    return this;
  }
  exec() {
    let list = docs.filter((d) => matches(d, this.filter));
    if (this.sortBy) {
      const [key, dir] = Object.entries(this.sortBy)[0];
      list = [...list].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * (dir < 0 ? -1 : 1));
    }
    return Promise.resolve(copy(this.single ? list[0] ?? null : list));
  }
  then(ok, fail) {
    return this.exec().then(ok, fail);
  }
}

module.exports = {
  find: (filter) => new Query(filter, false),
  findOne: (filter) => new Query(filter, true),
  async create(data) {
    docs.push(copy(data));
    return copy(data);
  },
  async findOneAndUpdate(filter, update) {
    const doc = docs.find((d) => matches(d, filter));
    if (!doc) return null;
    Object.assign(doc, update.$set || update);
    return copy(doc);
  },
  async findOneAndDelete(filter) {
    const i = docs.findIndex((d) => matches(d, filter));
    return i === -1 ? null : copy(docs.splice(i, 1)[0]);
  },
  async deleteMany() {
    const deletedCount = docs.length;
    docs = [];
    return { deletedCount };
  },
  async insertMany(list) {
    docs.push(...copy(list));
    return copy(list);
  },
  async countDocuments() {
    return docs.length;
  },
};
