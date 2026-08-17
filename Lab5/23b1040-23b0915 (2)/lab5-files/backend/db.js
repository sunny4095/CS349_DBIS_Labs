const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
});

const query = (text, params) => {
  return pool.query(text, params);
};

const connect = async () => {
  const client = await pool.connect();
  return client;
};

module.exports = {
    query: (text, params) => pool.query(text, params),
    connect: () => pool.connect(),
};
