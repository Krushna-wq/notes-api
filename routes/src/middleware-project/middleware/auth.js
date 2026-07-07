const authMe = (req, res, next) => {
    const token = req.headers['x-auth-token'];

    if(!token){
        return res.status(401).json({error: "No Token, Please Login"});
    };

    if(token != "user@123"){
        return res.status(403).json({error: "Invalid Token"});
    };

    req.user = {
        id: 1,
        name: "user1",
        role: "student"
    };

    next();
};

export default authMe;