const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    return res.status(401).json({ message: 'Unauthorized. Please login first.' });
};

const isAdmin = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.Role === 'Admin') {
        return next();
    }
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
};

module.exports = { isAuthenticated, isAdmin };
