const nodemailer = require("nodemailer");

async function emailProcessor(job) {
    const { payload } = job.data;

    console.log("[EMAIL] Processor started");
    console.log("[EMAIL] Payload received:", payload);
    const { to, subject, body } = payload || {};

    if (!to || !subject || !body) {
        throw new Error("Invaild email payload");
    }

    const transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: process.env.MAIL_PORT,
    });

    const info = await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject,
        text: body,
    });

    console.log("[EMAIL] Mail sent successfully");
    
    return { messageId: info.messageId };
};

module.exports = emailProcessor;