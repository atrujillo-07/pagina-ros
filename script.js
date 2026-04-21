// ===========================
// LOAD CONFIG FROM SERVER
// ===========================
let WA_NUMBER = '15746015071';   // fallback
let PHONE_DISPLAY = '+1 (574) 601-5071';

fetch('/api/config')
  .then(r => r.json())
  .then(cfg => {
    WA_NUMBER    = cfg.whatsapp;
    PHONE_DISPLAY = cfg.phone;
    applyPhoneNumbers();
  })
  .catch(() => {});  // static fallback stays if server unreachable

function applyPhoneNumbers() {
  // Update all WhatsApp hrefs (preserves current language message)
  document.querySelectorAll('.btn-whatsapp').forEach(btn => {
    const msg = encodeURIComponent(
      currentLang === 'en'
        ? 'Hello, I am interested in selling my house'
        : 'Hola, estoy interesado en vender mi casa'
    );
    btn.href = `https://wa.me/${WA_NUMBER}?text=${msg}`;
  });
  // Update displayed phone numbers
  document.querySelectorAll('.phone-number').forEach(el => {
    el.textContent = PHONE_DISPLAY;
  });
  // Update tel: links
  document.querySelectorAll('a[href^="tel:"]').forEach(el => {
    el.href = 'tel:+' + WA_NUMBER;
  });
}

// ===========================
// LANGUAGE SWITCHER
// ===========================
let currentLang = 'en';

function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  // Translate all elements with data-en / data-es
  document.querySelectorAll('[data-en][data-es]').forEach(el => {
    // Special case: btn-whatsapp has an inner <span> for text — skip the outer anchor
    if (el.classList.contains('btn-whatsapp')) return;
    el.innerHTML = el.getAttribute('data-' + lang);
  });

  // WhatsApp button: update inner span text + update the href message
  document.querySelectorAll('.btn-whatsapp [data-en][data-es]').forEach(el => {
    el.textContent = el.getAttribute('data-' + lang);
  });
  applyPhoneNumbers();

  // Translate placeholders
  document.querySelectorAll('[data-en-placeholder][data-es-placeholder]').forEach(el => {
    el.placeholder = el.getAttribute('data-' + lang + '-placeholder');
  });

  // Update toggle button label (show opposite language to switch to)
  document.getElementById('langLabel').textContent = lang === 'en' ? 'ES' : 'EN';

  // Update page title
  document.title = lang === 'en'
    ? 'B&F | We Buy Houses Fast & Fair'
    : 'B&F | Compramos Casas Rápido y Justo';
}

document.getElementById('langToggle').addEventListener('click', () => {
  applyLanguage(currentLang === 'en' ? 'es' : 'en');
});

// ===========================
// NAVBAR SCROLL
// ===========================
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ===========================
// HAMBURGER MENU
// ===========================
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const spans = hamburger.querySelectorAll('span');
  const isOpen = navLinks.classList.contains('open');
  spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
  spans[1].style.opacity  = isOpen ? '0' : '1';
  spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = '1'; });
  });
});

// ===========================
// SCROLL ANIMATIONS
// ===========================
const style = document.createElement('style');
style.textContent = '.visible { opacity: 1 !important; transform: translateY(0) !important; }';
document.head.appendChild(style);

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.paso, .prop-card, .test-card, .ad-card, .stat-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

// ===========================
// CONTACT FORM
// ===========================
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const btn  = form.querySelector('button[type="submit"]');

  btn.textContent = currentLang === 'en' ? 'Sending...' : 'Enviando...';
  btn.disabled = true;

  const data = {
    nombre:    form.nombre.value,
    telefono:  form.telefono.value,
    email:     form.email.value,
    direccion: form.direccion.value,
    mensaje:   form.mensaje.value,
  };

  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();

    if (json.ok) {
      btn.textContent = currentLang === 'en'
        ? '✓ Message sent! We will contact you soon.'
        : '✓ ¡Mensaje enviado! Te contactamos pronto.';
      btn.style.background = '#27ae60';
      form.reset();
      setTimeout(() => {
        btn.textContent = currentLang === 'en' ? 'Request a free offer' : 'Solicitar oferta gratuita';
        btn.style.background = '';
        btn.disabled = false;
      }, 4000);
    } else {
      throw new Error(json.error);
    }
  } catch (err) {
    btn.textContent = currentLang === 'en' ? 'Error — try again' : 'Error — intenta de nuevo';
    btn.style.background = '#e74c3c';
    btn.disabled = false;
    setTimeout(() => {
      btn.textContent = currentLang === 'en' ? 'Request a free offer' : 'Solicitar oferta gratuita';
      btn.style.background = '';
    }, 4000);
  }
});

// ===========================
// ANIMATED COUNTERS
// ===========================
const statNums = document.querySelectorAll('.stat-num');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const rawText = el.textContent.trim();
    // Only animate purely numeric values like "98%"
    const match = rawText.match(/^(\+?)(\d+)(%?)$/);
    if (!match) return;  // skip "24h", "$0 text", "+30%" with letters
    const prefix = match[1], target = parseInt(match[2]), suffix = match[3];
    let current = 0;
    const step = target / (1500 / 16);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = prefix + Math.floor(current) + suffix;
      if (current >= target) clearInterval(timer);
    }, 16);
    statsObserver.unobserve(el);
  });
}, { threshold: 0.5 });

statNums.forEach(el => statsObserver.observe(el));
