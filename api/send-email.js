const nodemailer = require('nodemailer');
const config     = require('../config');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { nombre, telefono, email, direccion, mensaje } = req.body;

  if (!nombre || !telefono) {
    return res.status(400).json({ ok: false, error: 'Missing required fields' });
  }

  const transporter = nodemailer.createTransport({
    host:   process.env.SMTP_HOST || config.SMTP_HOST,
    port:   process.env.SMTP_PORT || config.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER || config.SMTP_USER,
      pass: process.env.SMTP_PASS || config.SMTP_PASS,
    },
  });

  const dest = process.env.DESTINATION_EMAIL || config.DESTINATION_EMAIL;
  const from = process.env.FROM_NAME         || config.FROM_NAME;
  const user = process.env.SMTP_USER         || config.SMTP_USER;

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e0d8;border-radius:8px;overflow:hidden;">
      <div style="background:#1a1a2e;padding:24px 32px;">
        <h2 style="color:#c8922a;margin:0;font-size:1.4rem;">B&amp;F — Nuevo mensaje del formulario</h2>
      </div>
      <div style="padding:28px 32px;background:#fff;">
        <table style="width:100%;border-collapse:collapse;font-size:0.95rem;">
          <tr><td style="padding:10px 0;color:#666;width:160px;">Nombre</td>      <td style="padding:10px 0;font-weight:600;">${nombre}</td></tr>
          <tr><td style="padding:10px 0;color:#666;">Teléfono</td>     <td style="padding:10px 0;font-weight:600;">${telefono}</td></tr>
          <tr><td style="padding:10px 0;color:#666;">Correo</td>       <td style="padding:10px 0;">${email || '—'}</td></tr>
          <tr><td style="padding:10px 0;color:#666;">Dirección</td>    <td style="padding:10px 0;">${direccion || '—'}</td></tr>
          <tr><td style="padding:10px 0;color:#666;vertical-align:top;">Mensaje</td><td style="padding:10px 0;">${(mensaje || '—').replace(/\n/g, '<br/>')}</td></tr>
        </table>
      </div>
      <div style="background:#f9f6f1;padding:14px 32px;font-size:0.8rem;color:#999;">
        Enviado desde el formulario de contacto de B&amp;F
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from:    `"${from}" <${user}>`,
      to:      dest,
      replyTo: email || user,
      subject: `B&F — Nuevo contacto de ${nombre}`,
      html:    htmlBody,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
};
