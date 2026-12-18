
import nodemailer from "nodemailer";

const createTransporter = () => {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;

    if (!SMTP_USER || !SMTP_PASSWORD) {
        throw new Error(
            "SMTP credentials are missing. Check SMTP_USER and SMTP_PASSWORD in .env"
        );
    }

    return nodemailer.createTransport({
        host: SMTP_HOST || "smtp.gmail.com",
        port: Number(SMTP_PORT) || 587,
        secure: Number(SMTP_PORT) === 465,

        auth: {
            user: SMTP_USER,
            pass: SMTP_PASSWORD
        }
    });
};

const sendEmail = async ({ to, subject, html }) => {
    const transporter = createTransporter();

    const result = await transporter.sendMail({
        from: `"Notes API" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html
    });

    return result;
};

const verifyEmailConnection = async () => {
    const transporter = createTransporter();
    return transporter.verify();
};

export { sendEmail, verifyEmailConnection };
