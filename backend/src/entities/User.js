const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'User',
  tableName: 'users',

  columns: {
    id: { type: Number, primary: true, generated: 'increment' },
    fullName: { name: 'full_name', type: 'varchar', length: 100 },
    email: { type: 'varchar', length: 255, unique: true },
    passwordHash: { name: 'password_hash', type: 'text', select: false },
    createdAt: { name: 'created_at', type: 'timestamptz', createDate: true },
    resetTokenHash: { name: 'reset_token_hash', type: 'varchar', length: 64, nullable: true, select: false },
    resetTokenExpires: { name: 'reset_token_expires', type: 'timestamptz', nullable: true, select: false },
  },

   relations: 
   {
    tasks: { type: 'one-to-many', target: 'Task', inverseSide: 'user' },
  },


});