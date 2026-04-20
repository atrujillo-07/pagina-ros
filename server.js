const express  = require('express');
const nodemailer = require('nodemailer');
const path     = require('path');
const config   = require('./config');

const app  = express();
const PORT = 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));
app.use(express.json());

// SMTP transporter
const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  secure: false,
  auth: {
    user: config.SMTP_USER,
    pass: config.SMTP_PASS,
  },
});

// GET /api/config — exposes public settings to the frontend
app.get('/api/config', (req, res) => {
  res.json({
    whatsapp: config.WHATSAPP_NUMBER,
    phone:    config.PHONE_DISPLAY,
  });
});

// POST /send-email
app.post('/send-email', async (req, res) => {
  const { nombre, telefono, email, direccion, mensaje } = req.body;

  if (!nombre || !telefono) {
    return res.status(400).json({ ok: false, error: 'Missing required fields' });
  }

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
      from: `"${config.FROM_NAME}" <${config.SMTP_USER}>`,
      to:   config.DESTINATION_EMAIL,
      replyTo: email || config.SMTP_USER,
      subject: `B&F — Nuevo contacto de ${nombre}`,
      html: htmlBody,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => console.log(`B&F server running on http://localhost:${PORT}`));
