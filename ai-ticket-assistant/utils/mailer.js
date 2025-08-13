import nodemailer from 'nodemailer';


export const sendEmail = async( to , subject, text)=>{
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.MAILTRAP_SMTP_HOST,
            port: process.env.MAILTRAP_SMTP_PORT,
            secure: false,
            auth: {
              user: process.env.MAILTRAP_SMTP_USER,
              pass: process.env.MAILTRAP_SMTP_PASS,
            },
          });
        const info = await transporter.sendMail({
            from: '"Inngest AI Ticket Assistant"',
            to: to,
            subject: subject,
            text: text, // plain‑text body
            // html: "<b>Hello world?</b>", // HTML body
          });
        return info;
    } catch (error) {
        console.error("Error sending email:", error);
        
    }
}