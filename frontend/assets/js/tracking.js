// Single source for site tracking. Included on every page (static and generated) so tag IDs
// live in one place. Leads arrive via WhatsApp and phone, so those clicks are the conversions.
(function () {
  var GA4_ID = 'G-15T8Q53PTQ';
  var ADS_ID = 'AW-17964316904';
  var ADS_LEAD = ADS_ID + '/HNvQCOGA1rccEOjxhvZC';
  var PIXEL_ID = '1620014483487958';

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA4_ID);
  gtag('config', ADS_ID);

  !function (f, b, e, v, n, t, u) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v;
    u = b.getElementsByTagName(e)[0]; u.parentNode.insertBefore(t, u);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (/etsy\.com\//.test(href)) {
      // Outbound to the Etsy checkout: measured, but not a lead conversion for bidding.
      gtag('event', 'etsy_click', { link_url: href });
      fbq('trackCustom', 'EtsyClick');
      return;
    }
    var method = /^tel:/.test(href) ? 'phone'
      : /wa\.me|whatsapp\.com/.test(href) ? 'whatsapp' : null;
    if (!method) return;
    gtag('event', 'generate_lead', { method: method });
    gtag('event', 'conversion', { send_to: ADS_LEAD });
    fbq('track', 'Contact', { method: method });
  }, true);
})();
