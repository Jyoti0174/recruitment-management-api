// src/config/redis.js
const { createClient } = require('redis');
const logger = require('../utils/logger');

let client = null;

const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    logger.warn('REDIS_URL not set. Caching disabled.');
    return null;
  }
  try {
    client = createClient({ url: process.env.REDIS_URL });
    client.on('error', (err) => logger.error('Redis Error:', err));
    await client.connect();
    logger.info('✅ Redis connected');
    return client;
  } catch (err) {
    logger.warn('Redis connection failed. Caching disabled.');
    return null;
  }
};

const getCache = async (key) => {
  if (!client) return null;
  try {
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
};

const setCache = async (key, value, ttlSeconds = 300) => {
  if (!client) return;
  try {
    await client.setEx(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    logger.warn('Redis set error:', err.message);
  }
};

const deleteCache = async (key) => {
  if (!client) return;
  try { await client.del(key); } catch {}
};

const deleteCachePattern = async (pattern) => {
  if (!client) return;
  try {
    const keys = await client.keys(pattern);
    if (keys.length) await client.del(keys);
  } catch {}
};

module.exports = { connectRedis, getCache, setCache, deleteCache, deleteCachePattern };
