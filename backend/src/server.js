require('dotenv').config();
const express = require('express'), cors = require('cors');
const dataSource = require('./data-source');

for (const k of ['DATABASE_URL', 'JWT_SECRET'])
  if (!process.env[k]) { console.error(`Missing ${k}. Create server/.env from .env.example, then restart.`); process.exit(1); }



const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found' }));
app.use((err, req, res, next) => {
  console.error('Request failed:', err.message);
  res.status(500).json({ message: process.env.NODE_ENV === 'production' ? 'Something went wrong on our side' : `Server error: ${err.message}` });
});

const port = process.env.PORT || 5000;



dataSource.initialize()
  .then(() => { console.log('Database ready'); app.listen(port, () => console.log(`API running on port ${port}`)); })
  .catch((e) => { console.error('Database connection failed:', e.message); process.exit(1); });
