const { DataSource } = require('typeorm');
const User = require('./entities/User');
const Task = require('./entities/Task');


const url = (process.env.DATABASE_URL || '').replace(/[&?]channel_binding=[^&]*/g, '').replace('?&', '?');

module.exports = new DataSource({
  type: 'postgres',
  url,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
  entities: [User,Task],
  synchronize: process.env.DB_SYNC !== 'false',
  logging: process.env.DB_LOG === 'true' ? ['query', 'error'] : false,
});