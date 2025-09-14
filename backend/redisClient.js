

const redis = require("./redisMemoryFallback");

console.log("[INFO] Using in-memory session store (Redis disabled)");

module.exports = redis;
