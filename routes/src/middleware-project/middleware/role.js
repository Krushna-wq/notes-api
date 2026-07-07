const getRole = (role) => {
    return (req, res, next) => {
        if(!req.user || req.user.role !== role){
            return res.status(403).json({error: `Role ${role} required`});
        };
        next();
    };
};

export default getRole;