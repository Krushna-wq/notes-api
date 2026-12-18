
import crypto from "node:crypto";
import jwt from "jsonwebtoken";


const generateAccessToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m"
    });
};

const verifyAccessToken = (token) => {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

const generateRefreshToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"
    });
};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

const generateRandomToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

const generateResetToken = () => {
    const rawToken = generateRandomToken();
    const hashedToken = hashToken(rawToken);

    return {
        rawToken,
        hashedToken
    };
};

const generateVerificationToken = () => {
    const rawToken = generateRandomToken();
    const hashedToken = hashToken(rawToken);

    return {
        rawToken,
        hashedToken
    };
};

export {
    generateAccessToken,
    verifyAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
    generateRandomToken,
    hashToken,
    generateResetToken,
    generateVerificationToken
};
