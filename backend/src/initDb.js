require('dotenv').config();

const ds = require('./data-source');


ds.initialize()
  .then(() => { console.log('Schema ready'); return ds.destroy(); })
  .catch((e) => { console.error(e.message); process.exit(1); });
