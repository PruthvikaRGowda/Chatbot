

const store = {};

module.exports = {
  async rpush(key, value) {
    store[key] = store[key] || [];
    store[key].push(value);
  },
  async expire() {
    
  },
  async lrange(key, start, stop) {
    return store[key] || [];
  },
  async del(key) {
    delete store[key];
  }
};
