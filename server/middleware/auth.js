const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};

const authCustomer = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.role !== 'customer') {
      return res.status(403).json({ error: 'Access denied. Customer only.' });
    }
    next();
  });
};

const authDriver = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ error: 'Access denied. Driver only.' });
    }
    next();
  });
};

const authAdmin = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.role !== 'admin' && req.user.role !== 'manager') {
      return res.status(403).json({ error: 'Access denied. Admin/Manager only.' });
    }
    next();
  });
};

module.exports = { auth, authCustomer, authDriver, authAdmin };
