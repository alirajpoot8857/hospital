import nodemailer from "nodemailer";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailOptions) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    console.info(
      `[AuraCare Mail Preview] To: ${to} | Subject: ${subject}\n${html.replace(/<[^>]*>/g, " ").slice(0, 260)}...`
    );
    return { ok: true, mode: "preview" as const };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || "AuraCare Hospital <no-reply@auracare.health>",
      to,
      subject,
      html,
    });

    return { ok: true, mode: "smtp" as const };
  } catch (error) {
    console.error("[AuraCare Mail Error]", error);
    return { ok: false, mode: "error" as const };
  }
}
