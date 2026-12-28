// Klein blokkerend script: zet de js-klasse vóór de eerste weergave.
// Laadt de rest niet, dan komt de leesbare versie zonder JavaScript vanzelf terug.
(function (d) {
  d.classList.add('js');
  var rustig = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!rustig && 'IntersectionObserver' in window) d.classList.add('rv');
  setTimeout(function () { if (!window.stormVve) d.classList.remove('js', 'rv'); }, 5000);
})(document.documentElement);
