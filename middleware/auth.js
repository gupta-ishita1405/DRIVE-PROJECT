const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // Try to get token from cookie first, then Authorization header
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).redirect('/user/login');
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).redirect('/user/login');
    }
};

module.exports = authMiddleware;
