const config = require('../config');

module.exports = (req, res) => {
  res.json({
    whatsapp: process.env.WHATSAPP_NUMBER || config.WHATSAPP_NUMBER,
    phone:    process.env.PHONE_DISPLAY    || config.PHONE_DISPLAY,
  });
};
