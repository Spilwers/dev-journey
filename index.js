const express = require('express');
const { Client } = require('pg');

const app = express();

// Connect to Postgres using environment variables
const client = new Client({
  host: process.env.PG_HOST,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE,
  port: Number(process.env.PG_PORT || 5432)
});

client.connect()
  .then(() => console.log('Connected to Postgres'))
  .catch(err => console.error('Connection error', err.stack));

app.get('/', async (req, res) => {
  try {
    const result = await client.query('SELECT NOW()');
    res.send(`Hello from Docker! Postgres time: ${result.rows[0].now}`);
  } catch (err) {
    res.status(500).send('Database query failed: ' + err.message);
  }
});

app.get('/time', async (req, res) => {
  try {
    const result = await client.query('SELECT NOW()');
    res.json({ now: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/test', express.json(), async (req, res) => {
  const { msg } = req.body || { msg: 'no message' };
  try {
    const result = await client.query(
      'INSERT INTO test_table (msg) VALUES ($1) RETURNING *',
      [msg]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Server listening on port', process.env.PORT || 3000));
