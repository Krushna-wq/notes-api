import crypto from "crypto"
import jwt from "jsonwebtoken"

const generateAccessToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m"
    });
}

const verifyAccessToken = (token) => {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

const generateRefreshToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"
    });
}

const verifyRefreshToken = (token) => {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}

export const generateRandomToken = () => {
    return crypto.randomBytes(32).toString("hex");
}
export const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
}

export const generateResetToken = () => {
    const rawToken = generateRandomToken();
    const hashedToken = hashToken(rawToken);
<<<<<<< HEAD
    return {rawToken, hashedToken};
=======
    return { rawToken, hashedToken };
>>>>>>> a2e035a (feat: export JWT utility functions)
}

export {
    generateAccessToken,
    verifyAccessToken,
    generateRefreshToken,
    verifyRefreshToken
};