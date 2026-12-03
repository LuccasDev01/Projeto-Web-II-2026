import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendRecoverEmail(to: string, name: string, key: string) {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: "Recuperação de senha",
    text: `Olá, ${name}! Seu código de recuperação é: ${key}`,
    html: `
      <p>Olá, <strong>${name}</strong>!</p>
      <p>Seu código de recuperação de senha é:</p>
      <h2>${key}</h2>
      <p>Se você não solicitou, ignore este e-mail.</p>
    `,
  });
}