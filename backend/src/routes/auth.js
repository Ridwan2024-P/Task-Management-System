const router = require('express').Router();
const bcrypt = require('bcryptjs');
const ds = require('../data-source');
const { sign, requireAuth } = require('../auth');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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

    if (!email || !password) return res.status(400).json({ message: ' Enter your email and password' });

    const u = await users().findOne({
      where: { email: email.trim().toLowerCase() },
      select: ['id', 'fullName', 'email', 'createdAt', 'passwordHash'],
      
    });
    if (!u || !(await bcrypt.compare(password, u.passwordHash)))
      return res.status(401).json({ message: '  Email or password is incorrect' });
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
