/* "/" has no content of its own: pick the stored choice, else the first
   German or English entry in the browser's language list, else English. */
(function () {
  var pick = null;
  try { pick = localStorage.getItem('rx-lang'); } catch (e) {}
  if (pick !== 'de' && pick !== 'en') {
    pick = null;
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < langs.length; i++) {
      var l = String(langs[i] || '').toLowerCase().slice(0, 2);
      if (l === 'de' || l === 'en') { pick = l; break; }
    }
  }
  var base = location.pathname.replace(/\/(index\.html)?$/, '');
  location.replace(base + '/' + (pick || 'en') + '/' + location.search + location.hash);
})();
