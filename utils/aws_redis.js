require('dotenv').config();
const Redis = require('ioredis'); 

const PROD_CONFIG = {
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  username: process.env.REDIS_USERNAME,
  password: process.env.REDIS_PASSWORD,
  db: 0,
  tls: process.env.REDIS_TLS === 'true' ? {} : undefined,
}

const CONFIG = process.env.NODE_ENV === 'production' ? PROD_CONFIG : null;

const client = new Redis(CONFIG);

module.exports = client;