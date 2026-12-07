const router = require('express').Router();
const bcrypt = require('bcryptjs');
const ds = require('../data-source');
const { sign, requireAuth } = require('../auth');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000; 
const attempts = new Map();    
const loginKey = (req, email) => `${req.ip}|${email}`;

function lockSeconds(key) {

  const a = attempts.get(key);
    if (!a?.lockedUntil) return 0;

  if (a.lockedUntil > Date.now()) return Math.ceil((a.lockedUntil - Date.now()) / 1000);
  attempts.delete(key); 
  return 0;
}

function recordFailure(key) {
  const a = attempts.get(key) || {
     count: 0 
    };
  a.count += 1;
  a.last = Date.now();

  if (a.count >= MAX_ATTEMPTS) a.lockedUntil = Date.now() + LOCK_MS;
  attempts.set(key, a);

  return lockSeconds(key);
}

setInterval(() => {
  for (const [k, a] of attempts) if (Date.now() - a.last > LOCK_MS) attempts.delete(k);
}, 5 * 60 * 1000).unref();

const tooMany = (res, secs) => {
  res.set('Retry-After', String(secs));
  return res.status(429).json({
    message: `Too many failed attempts. Try again in ${Math.ceil(secs / 60)} minute(s).`,
    retryAfterSeconds: secs,
  });
};



const users = () => ds.getRepository('User');
const publicUser = (u) => ({ id: u.id, fullName: u.fullName, email: u.email, createdAt: u.createdAt });

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    const errors = {};

    if (!fullName?.trim()) errors.fullName = 'Full name is required';


  if (!EMAIL.test(email || '')) errors.email = 'Enter a valid email address';

    if (!password || password.length < 8) errors.password = 'Use at least 8 characters';

    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    if (Object.keys(errors).length) return res.status(400).json({ message: 'Fix the highlighted fields', errors });


    const user = await users().save(users().create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(password, 12),
    }));
    res.status(201).json({ token: sign(user.id), user: publicUser(user) });
  } 

  catch (e)
   {
    if ((e.code || e.driverError?.code) === '23505')
      return res.status(409).json({ message: 'This email is already registered', errors: { email: 'Already registered' } });
    next(e);
  }



});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) return res.status(400).json({ message: 'Enter your email and password' });

      const normalized = email.trim().toLowerCase();
    const key = loginKey(req, normalized);
    const wait = lockSeconds(key);
    if (wait) return tooMany(res, wait);

    const u = await users().findOne({
      where: { email: normalized },
      select: ['id', 'fullName', 'email', 'createdAt', 'passwordHash'],
    });


    if (!u || !(await bcrypt.compare(password, u.passwordHash))) {
      const lockedFor = recordFailure(key);
      if (lockedFor) return tooMany(res, lockedFor); 
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }

    attempts.delete(key); 
    res.json({ token: sign(u.id), user: publicUser(u) });
  } 

  
  catch (e)
   { 
    next(e);
   }


});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const u = await users().findOneBy({ id: req.userId });

    if (!u) return res.status(404).json({ message: 'user not found  ' });

    res.json({ user: publicUser(u) });

  } catch (e) { next(e); }
});


module.exports = router;
