const path = require("path");
const express = require("express");
const nodemailer = require("nodemailer");

const app = express();

app.use(express.json({ limit: "64kb" }));
app.use(express.static(__dirname));

function getSmtpConfig() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure =
    String(process.env.SMTP_SECURE || "").toLowerCase() === "true";

  if (!host || !user || !pass) return null;

  return { host, port, secure, auth: { user, pass } };
}

app.post("/api/contact", async (req, res) => {
  const nombre = String(req.body?.nombre || "").trim();
  const correo = String(req.body?.correo || "").trim();
  const mensaje = String(req.body?.mensaje || "").trim();

  if (!nombre || !correo || !mensaje) {
    return res
      .status(400)
      .json({ ok: false, error: "Campos incompletos." });
  }

  const smtpConfig = getSmtpConfig();
  if (!smtpConfig) {
    return res.status(501).json({
      ok: false,
      error: "SMTP no configurado en el servidor.",
    });
  }

  const to =
    process.env.CONTACT_TO || "contacto@alcanzaproyectosdetics.com";
  const from = process.env.CONTACT_FROM || smtpConfig.auth.user;

  try {
    const transporter = nodemailer.createTransport(smtpConfig);

    await transporter.sendMail({
      from,
      to,
      replyTo: correo,
      subject: `Nuevo contacto desde landing: ${nombre}`,
      text: `Nombre: ${nombre}\nCorreo: ${correo}\n\nMensaje:\n${mensaje}\n`,
    });

    return res.json({ ok: true });
  } catch (error) {
    return res
      .status(500)
      .json({ ok: false, error: "No se pudo enviar el correo." });
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const port = Number(process.env.PORT || "3000");
app.listen(port);
