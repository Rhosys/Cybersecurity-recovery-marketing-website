/* Runs in <head> after the hreflang links. If the visitor chose a language in
   the footer, follow it to this page's translation. Crawlers have no stored
   choice, so they always get the URL they asked for. */
(function () {
  try {
    var pref = localStorage.getItem('rx-lang');
    if (!pref) return;
    var lang = document.documentElement.lang.slice(0, 2);
    if (pref === lang) return;
    var alt = document.querySelector('link[rel="alternate"][hreflang="' + pref + '"]');
    if (!alt) return;
    var target = new URL(alt.href).pathname;
    if (target !== location.pathname) location.replace(target + location.hash);
  } catch (e) {}
})();
