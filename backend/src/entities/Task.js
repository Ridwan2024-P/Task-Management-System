const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({


  name: 'Task',
  tableName: 'tasks',


  columns: {


    id: { type: Number, primary: true, generated: 'increment' },
    userId: { name: 'user_id', type: Number },
    title: { type: 'varchar', length: 150 },


description: { type: 'text', default: '' },
    priority: { type: 'varchar', length: 10, default: 'medium' },
    status: { type: 'varchar', length: 12, default: 'pending' },

    
    dueDate: { name: 'due_date', type: 'date', nullable: true },
    createdAt: { name: 'created_at', type: 'timestamptz', createDate: true },
    updatedAt: { name: 'updated_at', type: 'timestamptz', updateDate: true },

  },


  relations: {
    user: { type: 'many-to-one', target:'User',joinColumn: { name: 'user_id' },  onDelete: 'CASCADE', inverseSide: 'tasks' },
  },


  indices: [{ name: 'idx_tasks_user', columns: ['userId', 'status'] }],
  
  
  checks: [
    { name: 'CHK_tasks_priority', expression: `"priority" IN ('low','medium','high')` },
    { name: 'CHK_tasks_status', expression: `"status" IN ('pending','in_progress','completed')` },
  ],


});