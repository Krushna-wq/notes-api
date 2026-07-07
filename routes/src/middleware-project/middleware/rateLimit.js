const rateLimit = (maxRequest) => {
    let count = 0;
    return (req, res, next) => {
        count++;

        if(count > maxRequest){
            return res.status(429).json({error: "Too many requests, Please try after some time"});
        };
       next();
    };
};

export default rateLimit;