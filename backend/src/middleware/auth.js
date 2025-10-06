const { verifyJwt } = require('../utils/jwt');

function requireAuth(roles = []) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const decoded = verifyJwt(token);
    if (!decoded) return res.status(401).json({ error: 'Invalid token' });
    if (roles.length > 0 && !roles.includes(decoded.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    req.user = decoded;
    next();
  };
}

module.exports = { requireAuth };
