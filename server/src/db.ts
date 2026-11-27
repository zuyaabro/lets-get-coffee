import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  host: "localhost",
  port: 5433,
  database: "coffee_blog",
  user: "zuyaabro",
});

export default pool;
