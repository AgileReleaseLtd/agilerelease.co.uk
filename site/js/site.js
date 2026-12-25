// Agile Release — static marketing site. Self-contained: mobile menu (the cookie banner is js/consent.js).
// Adapted from the EasyTaxer static-site template (site.js), with the EasyTaxer-only
// sandbox-reveal (/api/public-env) and Umami-live-host logic removed — these are
// standalone brochure drafts with no backend.
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const button = document.getElementById('mobile-menu-button');
    const icon = document.getElementById('mobile-menu-icon');
    if (!menu || !button || !icon) return;
    const isOpen = menu.classList.toggle('hidden') === false;
    button.setAttribute('aria-expanded', String(isOpen));
    icon.classList.toggle('fa-bars', !isOpen);
    icon.classList.toggle('fa-xmark', isOpen);
}

(function () {
    const menuButton = document.getElementById('mobile-menu-button');
    if (menuButton) {
        menuButton.addEventListener('click', toggleMobileMenu);
    }
    document.querySelectorAll('#mobile-menu a').forEach(function (link) {
        link.addEventListener('click', toggleMobileMenu);
    });

    // #2404 — the cookie banner moved to js/consent.js: it exists only when a GA4 measurement id is
    // configured (js/ga4-config.js), and asks for opt-in consent to Google Analytics.

    // a-005: count taps on the WhatsApp and email buttons as a GA4 "generate_lead" event, with which
    // button it was (data-track, e.g. "home-price-booking"). js/consent.js defines gtag only after the
    // visitor accepts analytics cookies, so nothing is counted for anyone else, and what people then
    // write is never seen. In GA4, mark generate_lead as a key event and register "contact_place" as an
    // event-scoped custom dimension to see the places in reports.
    document.querySelectorAll('a[href^="https://wa.me/"], a[href^="mailto:"]').forEach(function (link) {
        link.addEventListener('click', function () {
            if (typeof window.gtag !== 'function') return;
            window.gtag('event', 'generate_lead', {
                method: link.getAttribute('href').indexOf('mailto:') === 0 ? 'email' : 'whatsapp',
                contact_place: link.getAttribute('data-track') || 'other'
            });
        });
    });
})();
