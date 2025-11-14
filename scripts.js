// scripts.js — Clarity Lab
// Grundläggande interaktivitet: mobilnav, footer-år och formulärhantering (mailto).
// Kommentarer på svenska för enkel anpassning.

/* ---------- Hjälpfunktioner ---------- */

/**
 * Safely get element by selector or return null
 * @param {string} sel - CSS selector
 * @returns {Element|null}
 */
function qs(sel) {
  try { return document.querySelector(sel); }
  catch (e) { return null; }
}

/**
 * URL-encoda text för mailto-body men behåller nya rader
 * @param {string} text
 * @returns {string}
 */
function encodeMailBody(text) {
  // encodeURIComponent men ersätt %0A med %0A (behålls) — encodeURIComponent gör detta redan
  return encodeURIComponent(text);
}

/* ---------- Mobilnavigation ---------- */

const navToggle = qs('#nav-toggle');
const mainNav = qs('.main-nav');

if (navToggle && mainNav) {
  // Sätt initialt aria-expanded korrekt (för fall där CSS döljer nav)
  navToggle.setAttribute('aria-expanded', mainNav.style.display === 'block' ? 'true' : 'false');

  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    const willOpen = !expanded;

    // Toggle display — vi använder block/flex beroende på layout; block är säkert här.
    mainNav.style.display = willOpen ? 'block' : 'none';
    navToggle.setAttribute('aria-expanded', String(willOpen));
  });

  // När en länk klickas i navigeringen på mobil: stäng menyn
  mainNav.addEventListener('click', (ev) => {
    const target = ev.target;
    if (target && target.tagName === 'A' && window.innerWidth <= 800) {
      mainNav.style.display = 'none';
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // Hantera fönsterstorleksändring så att nav inte fastnar i fel läge
  window.addEventListener('resize', () => {
    if (window.innerWidth > 800) {
      // Låt CSS sköta visningen på desktop
      mainNav.style.display = '';
      navToggle.setAttribute('aria-expanded', 'false');
    } else {
      // På mobil: göm nav som standard
      if (getComputedStyle(mainNav).display === 'block' && navToggle.getAttribute('aria-expanded') === 'true') {
        // behåll öppet om det var öppet
      } else {
        mainNav.style.display = 'none';
      }
    }
  });
}

/* ---------- Footer år ---------- */

const yearEl = qs('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

/* ---------- Sign Up Form: skapa mailto-länk ---------- */

const signupForm = qs('#signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Hämta fälten säkert
    const form = e.currentTarget;
    const name = (form.querySelector('[name="name"]') || {}).value || '';
    const email = (form.querySelector('[name="email"]') || {}).value || '';
    const org = (form.querySelector('[name="org"]') || {}).value || '';
    const phone = (form.querySelector('[name="phone"]') || {}).value || '';
    const message = (form.querySelector('[name="message"]') || {}).value || '';

    // Enkel klientvalidering (utöver HTML required)
    if (!name.trim() || !email.trim() || !org.trim()) {
      alert('Vänligen fyll i namn, e-post och organisation.');
      return;
    }

    // Bygg mailto
    const to = 'sandra.svensson@medieinstitutet.se';
    const subject = encodeURIComponent('Ny registrering från Clarity Lab');
    const bodyParts = [
      `Namn: ${name.trim()}`,
      `E-post: ${email.trim()}`,
      `Organisation: ${org.trim()}`,
      phone.trim() ? `Telefon: ${phone.trim()}` : null,
      '',
      message.trim() ? 'Meddelande:' : null,
      message.trim() ? message.trim() : null
    ].filter(Boolean).join('\n');

    const bodyEncoded = encodeMailBody(bodyParts);

    // mailto-länk
    const mailto = `mailto:${to}?subject=${subject}&body=${bodyEncoded}`;

    try {
      window.location.href = mailto;
    } catch (err) {
      window.open(mailto, '_self');
    }

    // Visa bekräftelse
    showTemporaryMessage('Tack för din registrering! Din e-postklient öppnas nu.', 8000);
    
    // Rensa formuläret
    form.reset();
  });
}

/* ---------- Kontaktformulär: skapa mailto-länk ---------- */

const contactForm = qs('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Hämta fälten säkert
    const form = e.currentTarget;
    const name = (form.querySelector('[name="name"]') || {}).value || '';
    const email = (form.querySelector('[name="email"]') || {}).value || '';
    const org = (form.querySelector('[name="org"]') || {}).value || '';
    const message = (form.querySelector('[name="message"]') || {}).value || '';

    // Enkel klientvalidering (utöver HTML required)
    if (!name.trim() || !email.trim() || !message.trim()) {
      // Visa enkel alert — ersätt gärna med en snyggare UI-feedback
      alert('Vänligen fyll i namn, e-post och meddelande innan du skickar.');
      return;
    }

    // Bygg mailto
    const to = 'sandra.svensson@medieinstitutet.se';
    const subject = encodeURIComponent('Kontakt från Clarity Lab — webbformulär');
    const bodyParts = [
      `Namn: ${name.trim()}`,
      `E-post: ${email.trim()}`,
      org.trim() ? `Organisation: ${org.trim()}` : null,
      '',
      'Meddelande:',
      message.trim()
    ].filter(Boolean).join('\n');

    const bodyEncoded = encodeMailBody(bodyParts);

    // mailto-länk — använd window.location.href för att öppna e-postklienten
    const mailto = `mailto:${to}?subject=${subject}&body=${bodyEncoded}`;

    // Öppna i nytt fönster/tab för bättre kompatibilitet i vissa miljöer
    try {
      window.location.href = mailto;
    } catch (err) {
      // fallback
      window.open(mailto, '_self');
    }

    // Optionellt: visa bekräftelse i UI (notera att användaren fortfarande skickar via sin e-postklient)
    // Exempel: skapa ett litet meddelande under formuläret (kan anpassas)
    showTemporaryMessage('Din e-postklient öppnas nu. Om inget händer, skicka direkt till sandra.svensson@medieinstitutet.se');
  });
}

/* ---------- Hjälp: visa temporärt meddelande under formuläret ---------- */
function showTemporaryMessage(text, timeout = 6000) {
  // Försök hitta en container att visa i
  const container = qs('#kontakt') || qs('#contact-form') || qs('main') || document.body;
  if (!container) return;

  // Skapa meddelanderuta
  const msg = document.createElement('div');
  msg.className = 'temp-message';
  msg.setAttribute('role', 'status');
  msg.style.marginTop = '12px';
  msg.style.padding = '10px';
  msg.style.borderRadius = '8px';
  msg.style.background = '#f3f8ff';
  msg.style.border = '1px solid #dbe9ff';
  msg.style.color = '#03396a';
  msg.textContent = text;

  // Placera efter formuläret när möjligt
  const after = qs('#contact-form') || container;
  after.parentNode.insertBefore(msg, after.nextSibling);

  setTimeout(() => {
    msg.remove();
  }, timeout);
}

/* ---------- Kommentar om serverbaserad formulärhantering ---------- */
/*
  OBS: I produktion rekommenderas att inte använda mailto:
  - Mailto kräver att användarens e-postklient är korrekt konfigurerad.
  - Det finns ingen serverlagring, spårning eller bekräftelse från er sida.

  För att skicka formulär via en server/tjänst:
  - Ersätt mailto-delen med en fetch() till er endpoint (POST JSON eller form-data).
  - Eller konfigurera Formspree/Netlify/Make/Zapier och posta till deras endpoint.
  - När ni vill att jag uppdaterar detta till exempelvis Formspree, säg vilken tjänst så ger jag en färdig kodändring.
*/
