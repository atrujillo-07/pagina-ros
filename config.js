// =============================================
// CONFIGURACIÓN DE CORREO — B&F
// =============================================
// Cambia estos valores según tu proveedor SMTP.
//
// Para Gmail:
//   1. Activa verificación en 2 pasos en tu cuenta Google
//   2. Ve a: Google Account > Security > App Passwords
//   3. Crea una contraseña de aplicación y pégala en SMTP_PASS
//
// Para Outlook / Hotmail: usa smtp-mail.outlook.com / puerto 587
// Para otros: consulta el host SMTP de tu proveedor

module.exports = {
  // ── Número de WhatsApp y teléfono (solo dígitos para el link, con formato para mostrar) ──
  WHATSAPP_NUMBER: '15746015071',         // sin +, espacios ni guiones
  PHONE_DISPLAY:   '+1 (574) 601-5071',  // formato visible en la página

  // ── Correo DONDE llegan los mensajes del formulario ──
  DESTINATION_EMAIL: 'tuempresa@gmail.com',

  // ── Cuenta desde la que se ENVÍA el correo ──
  SMTP_HOST: 'smtp.gmail.com',
  SMTP_PORT: 587,
  SMTP_USER: 'tuempresa@gmail.com',
  SMTP_PASS: 'xxxx xxxx xxxx xxxx',   // Contraseña de aplicación (no tu contraseña normal)

  // ── Nombre que aparece como remitente ──
  FROM_NAME: 'B&F Formulario Web',
};
