const router = require('express').Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const ds = require('../data-source');
const { sign, requireAuth } = require('../auth');
const { sendResetEmail } = require('../mailer');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000; 
const RESET_TTL_MS = 30 * 60 * 1000; 
const attempts = new Map();    
const loginKey = (req, email) => `${req.ip}|${email}`;
const passwordKey = (req) => `${req.ip}|password:${req.userId}`;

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



//Update profile (name and email)
router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const { fullName, email } = req.body;

    const errors = {};

    if (!fullName?.trim()) errors.fullName = 'Full name is required';
    else if (fullName.trim().length > 100) errors.fullName = 'Keep your name under 100 characters';

    if (!EMAIL.test(email || '')) errors.email = 'Enter a valid email address';

    if (Object.keys(errors).length) return res.status(400).json({ message: 'Fix the highlighted fields', errors });


    const u = await users().findOneBy({ id: req.userId });

    if (!u) return res.status(404).json({ message: 'User not found' });

    u.fullName = fullName.trim();
    u.email = email.trim().toLowerCase();

    res.json({ user: publicUser(await users().save(u)) });
  } 

  catch (e)
   {
    if ((e.code || e.driverError?.code) === '23505')
      return res.status(409).json({ message: 'This email is already registered', errors: { email: 'Already registered' } });
    next(e);
  }


});



//Change password
router.put('/me/password', requireAuth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    const errors = {};

    if (!currentPassword) errors.currentPassword = 'Enter your current password';

    if (!newPassword || newPassword.length < 8) errors.newPassword = 'Use at least 8 characters';
    else if (newPassword === currentPassword) errors.newPassword = 'Choose a different password';

    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    if (Object.keys(errors).length) return res.status(400).json({ message: 'Fix the highlighted fields', errors });


    const key = passwordKey(req);
    const wait = lockSeconds(key);
    if (wait) return tooMany(res, wait);

    const u = await users().findOne({ where: { id: req.userId }, select: ['id', 'passwordHash'] });

    if (!u || !(await bcrypt.compare(currentPassword, u.passwordHash))) {
      const lockedFor = recordFailure(key);
      if (lockedFor) return tooMany(res, lockedFor);
      return res.status(400).json({ message: 'Current password is incorrect', errors: { currentPassword: 'Current password is incorrect' } });
    }

    attempts.delete(key);
    await users().update({ id: req.userId }, { passwordHash: await bcrypt.hash(newPassword, 12) });
    res.json({ message: 'Password updated' });
  } 

  catch (e)
   { 
    next(e);
   }


});



//Forgot password: email a one-time reset link
const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');

router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();

    if (!EMAIL.test(email))
      return res.status(400).json({ message: 'Enter a valid email address', errors: { email: 'Enter a valid email address' } });

    // Every request counts, so nobody can use this endpoint to spam inboxes.
    const key = `${req.ip}|forgot`;
    const wait = lockSeconds(key);
    if (wait) return tooMany(res, wait);
    recordFailure(key);

    const u = await users().findOne({ where: { email }, select: ['id', 'fullName', 'email'] });

    if (u) {
      const token = crypto.randomBytes(32).toString('hex');
      await users().update({ id: u.id }, {
        resetTokenHash: hashToken(token),
        resetTokenExpires: new Date(Date.now() + RESET_TTL_MS),
      });

      const link = `${process.env.CLIENT_ORIGIN || 'http://localhost:5173'}/reset-password?token=${token}`;
      // Not awaited: the response time must not reveal whether the email exists.
      sendResetEmail(u.email, u.fullName, link).catch((e) => console.error('Reset email failed:', e.message));
    }

    // Same answer whether or not the account exists.
    res.json({ message: 'If an account exists for that email, a reset link has been sent.' });
  }

  catch (e)
   {
    next(e);
   }
});



//Reset password with the emailed token
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    const errors = {};

    if (!newPassword || newPassword.length < 8) errors.newPassword = 'Use at least 8 characters';

    if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    if (Object.keys(errors).length) return res.status(400).json({ message: 'Fix the highlighted fields', errors });

    const key = `${req.ip}|reset`;
    const wait = lockSeconds(key);
    if (wait) return tooMany(res, wait);

    const u = typeof token === 'string' && token
      ? await users().findOne({ where: { resetTokenHash: hashToken(token) }, select: ['id', 'resetTokenExpires'] })
      : null;

    if (!u || !u.resetTokenExpires || u.resetTokenExpires.getTime() < Date.now()) {
      const lockedFor = recordFailure(key);
      if (lockedFor) return tooMany(res, lockedFor);
      return res.status(400).json({ message: 'This reset link is invalid or has expired. Request a new one.' });
    }

    attempts.delete(key);
    // The token is cleared in the same update, so a link works only once.
    await users().update({ id: u.id }, {
      passwordHash: await bcrypt.hash(newPassword, 12),
      resetTokenHash: null,
      resetTokenExpires: null,
    });
    res.json({ message: 'Password reset. You can log in with your new password.' });
  }

  catch (e)
   {
    next(e);
   }
});


//Delete account
router.delete('/me', requireAuth, async (req, res, next) => {
  try {
    const { password } = req.body || {};

    const key = passwordKey(req);
    const wait = lockSeconds(key);
    if (wait) return tooMany(res, wait);

    const u = await users().findOne({ where: { id: req.userId }, select: ['id', 'passwordHash'] });

    if (!u || !password || !(await bcrypt.compare(password, u.passwordHash))) {
      const lockedFor = recordFailure(key);
      if (lockedFor) return tooMany(res, lockedFor);
      return res.status(400).json({ message: 'Password is incorrect', errors: { password: 'Password is incorrect' } });
    }

    attempts.delete(key);
    await users().delete({ id: req.userId }); // tasks are removed too (ON DELETE CASCADE)
    res.json({ message: 'Account deleted' });
  } 

  catch (e)
   { 
    next(e);
   }


});


module.exports = router;