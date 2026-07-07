const logs = [];

const logger = (req, res, next) => {

    const logEntry = `${req.method} : ${req.url}`;
    logs.push(logEntry);
    console.log(`[LOG] -- ${logEntry}`);
    next();
};

export default logger;