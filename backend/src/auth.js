const jwt = require('jsonwebtoken');
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });



function requireAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');

  try { 

    req.userId = jwt.verify(token, process.env.JWT_SECRET).id; next(); 
  
  }
  catch 
  { 
    
    res.status(401).json({ message: 'Your session has expired. Log in again.' });
   
  }
}


module.exports = { sign, requireAuth };