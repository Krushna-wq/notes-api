
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
    }
});

const sendEmail = async ({ to, subject, html }) => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
        throw new Error("Email SMTP credentials are not configured");
    }

    const result = await transporter.sendMail({
        from: `"Notes API" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html
    });

    return result;
};

const verifyEmailConnection = async () => {
    return transporter.verify();
};

export { sendEmail, verifyEmailConnection };
