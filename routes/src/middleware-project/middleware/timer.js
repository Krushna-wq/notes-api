const timer = (req, res, next) => {
    req.startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - req.startTime;
        console.log(`[TIMER] ${req.method} : ${req.url} took ${duration}ms`);
    });
    next();
};

export default timer;