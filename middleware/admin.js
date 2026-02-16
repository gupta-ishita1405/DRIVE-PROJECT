const adminMiddleware = (req, res, next) => {
    if (!req.user) {
        return res.status(401).redirect('/user/login');
    }
    
    if (!req.user.isAdmin) {
        return res.status(403).render('forbidden', { user: req.user });
    }
    
    next();
};

module.exports = adminMiddleware;
