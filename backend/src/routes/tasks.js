const router = require('express').Router();
const ds = require('../data-source');
const { requireAuth } = require('../auth');
router.use(requireAuth);

const tasks = () => ds.getRepository('Task');

const PRIORITY =[
  'low', 
  'medium', 
  'high'
  ], 

  STATUS = [
    'pending', 
    'in_progress', 
    'completed'
  ];

const SORTS = {
  newest: [['t.createdAt', 'DESC']],

  oldest: [['t.createdAt', 'ASC']],

  due: [['t.dueDate', 'ASC', 'NULLS LAST'], ['t.createdAt', 'DESC']],

  priority: [['priority_rank', 'ASC'], ['t.createdAt', 'DESC']],

};
const PRIORITY_RANK = "CASE t.priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END";

const toDto = (t) => ({

  id: t.id,
  title: t.title,
  description: t.description,

  priority: t.priority,
  status: t.status,
  dueDate: t.dueDate,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt



});





function validate(b) {
  const e = {}, t = b.title?.trim();

  if (!t)
    e.title = 'Title is required';
  else if (t.length > 150)
    e.title = 'Keep the title under 150 characters';

  if (!PRIORITY.includes(b.priority))
    e.priority = 'Choose a priority';

  if (!STATUS.includes(b.status))
    e.status = 'Choose a status';

  if (b.dueDate && isNaN(Date.parse(b.dueDate)))
    e.dueDate = 'Enter a valid date';

  return e;
}




const fail = (res, errors) => res.status(400).json({ message: 'Fix the highlighted fields', errors });
const fields = (b) => ({ title: b.title.trim(), description: b.description?.trim() || '',
  priority: b.priority, status: b.status, dueDate: b.dueDate || null });



router.param('id', (req, res, next, id) =>
  Number.isInteger(+id) ? next() : res.status(400).json({ message: 'Invalid task id' }));

//stats
router.get('/stats', async (req, res, next) => {
  try {
    const r = await tasks().createQueryBuilder('t')
      .select('count(*)::int', 'total')
      .addSelect(`count(*) FILTER (WHERE t.status = 'pending')::int`, 'pending')
      .addSelect(`count(*) FILTER (WHERE t.status = 'in_progress')::int`, 'inProgress')
      .addSelect(`count(*) FILTER (WHERE t.status = 'completed')::int`, 'completed')
      .addSelect(`count(*) FILTER (WHERE t.dueDate < CURRENT_DATE AND t.status <> 'completed')::int`, 'overdue')
      .where('t.userId = :uid', { uid: req.userId })
      .getRawOne();
    res.json(r);
  } catch (e) { next(e); }
});




//Create the Task
router.post('/', async (req, res, next) => {
  try {
    const errors = validate(req.body);

    if (Object.keys(errors).length) return fail(res, errors);


    const task = await tasks().save(tasks().create({ userId: req.userId, ...fields(req.body) }));
    res.status(201).json({ task: toDto(task) });
  } catch (e) { next(e); }
});



//Get The Task
router.get('/:id', async (req, res, next) => {
  try {
    const task = await tasks().findOneBy({ id: +req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task: toDto(task) });
  } catch (e) { next(e); }
});



//Delete The Task
router.delete('/:id', async (req, res, next) => {
  try {
    const { affected } = await tasks().delete({ id: +req.params.id, userId: req.userId });
    if (!affected) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (e) { next(e); }
});



//update task 
router.put('/:id', async (req, res, next) => {
  try {
    const errors = validate(req.body);
    if (Object.keys(errors).length) return fail(res, errors);
    const task = await tasks().findOneBy({ id: +req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task: toDto(await tasks().save(Object.assign(task, fields(req.body)))) });
  } catch (e) { next(e); }
});





//Search Task and get
router.get('/', async (req, res, next) => {
  try {

    const { q, status, priority, due, sort, open, hasDue } = req.query;
    const qb = tasks().createQueryBuilder('t').where('t.userId = :uid', { uid: req.userId });

    if (q?.trim()) qb.andWhere('t.title ILIKE :q', { q: `%${q.trim()}%` });
    if (STATUS.includes(status)) qb.andWhere('t.status = :status', { status });
    if (open === '1') qb.andWhere(`t.status <> 'completed'`);
    if (hasDue === '1') qb.andWhere('t.dueDate IS NOT NULL');
    if (PRIORITY.includes(priority)) qb.andWhere('t.priority = :priority', { priority });
    if (due === 'overdue') qb.andWhere(`t.dueDate < CURRENT_DATE AND t.status <> 'completed'`);
    if (due === 'today') qb.andWhere('t.dueDate = CURRENT_DATE');
    if (due === 'week') qb.andWhere('t.dueDate BETWEEN CURRENT_DATE AND CURRENT_DATE + 7');


    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const total = await qb.getCount();
    const pages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), pages);
    const order = SORTS[sort] || SORTS.newest;


    if (order === SORTS.priority) qb.addSelect(PRIORITY_RANK, 'priority_rank');

    order.forEach(([col, dir, nulls], i) => qb[i ? 'addOrderBy' : 'orderBy'](col, dir, nulls));
    qb.addOrderBy('t.id', 'DESC'); s
    const rows = await qb.offset((page - 1) * limit).limit(limit).getMany();
    res.json({ tasks: rows.map(toDto), total, page, pages, limit });
  } 
  catch (e)
   { 
    next(e);
   }



});










module.exports = router;