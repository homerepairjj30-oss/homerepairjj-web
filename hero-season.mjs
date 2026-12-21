/** Calendario decorativo de Home Repair JJ, según la hora de España peninsular.
 * Cambiar MANUAL_THEME a una estación válida permite una excepción editorial.
 * "auto" vuelve al calendario normal. No almacena datos ni conecta con servicios. */
const MANUAL_THEME = 'auto';
const THEMES = new Set(['christmas', 'winter', 'spring', 'summer', 'autumn', 'original']);
const PHOTOS = {
  christmas:'hero-navidad-nevada.webp',
  winter:'hero-invierno.webp',
  spring:'hero-primavera.webp',
  summer:'hero-verano.webp',
  autumn:'hero-otono.webp'
};
const madridCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid', month: 'numeric', day: 'numeric'
});

export function getSeason(date = new Date(), override = MANUAL_THEME) {
  if (THEMES.has(override)) return override;
  const parts = madridCalendar.formatToParts(date);
  const month = Number(parts.find(p => p.type === 'month').value);
  const day = Number(parts.find(p => p.type === 'day').value);
  const md = month * 100 + day;
  if (md >= 1201 || md <= 106) return 'christmas';
  if (md < 320) return 'winter';
  if (md < 621) return 'spring';
  if (md < 923) return 'summer';
  return 'autumn';
}

// Decorative elements never receive pointer events; the snow button is separate.
let snowObserver;
function createLights(doc, container) {
  if (!container) return;
  const lights = doc.createElement('div');
  lights.className = 'jj-christmas-lights';
  lights.setAttribute('aria-hidden', 'true');
  for(let n=0;n<11;n++){
    const bulb=doc.createElement('i');
    bulb.style.setProperty('--sag', Math.round(7*Math.sin(Math.PI*n/10))+'px');
    lights.append(bulb);
  }
  container.prepend(lights);
}

function addChristmasDetails(hero) {
  const doc = hero.ownerDocument;
  const control = doc.createElement('button');
  control.type = 'button';
  control.className = 'jj-snow-toggle';
  control.textContent = 'Pausar nieve';
  control.setAttribute('aria-controls', 'jj-snow-layer');
  control.addEventListener('click', () => {
    const paused = hero.dataset.jjSnowPaused !== 'true';
    hero.dataset.jjSnowPaused = String(paused);
    control.textContent = paused ? 'Activar nieve' : 'Pausar nieve';
  });
  (doc.querySelector('header .nav') || hero).append(control);
  createLights(doc, doc.querySelector('#servicios'));
  createLights(doc, doc.querySelector('#contacto .contact-box'));
  // Let the browser stop the animation when the hero isn't visible.
  if ('IntersectionObserver' in doc.defaultView) {
    snowObserver = new doc.defaultView.IntersectionObserver(entries => {
      hero.dataset.jjSnowOffscreen = String(!entries[0].isIntersecting);
    });
    snowObserver.observe(hero);
  }
}

export function applySeason(hero, date = new Date(), override = MANUAL_THEME) {
  if (!hero) return;
  const season = getSeason(date, override);
  const doc = hero.ownerDocument;
  doc.documentElement.dataset.jjTheme = season;
  const widget = doc.getElementById('jj-widget');
  if (widget) {
    if (season === 'christmas') widget.dataset.jjHoliday = 'christmas';
    else delete widget.dataset.jjHoliday;
  }
  if (hero.dataset.jjSeason === season) return;
  hero.dataset.jjSeason = season;
  delete hero.dataset.jjSeasonPhoto;
  delete hero.dataset.jjSnowPaused;
  delete hero.dataset.jjSnowOffscreen;
  snowObserver?.disconnect();
  snowObserver = undefined;
  doc.querySelectorAll('.jj-snow-toggle, .jj-christmas-lights').forEach(el => el.remove());
  if (PHOTOS[season]) {
    // Keep the original photo if a seasonal asset is unavailable.
    const picture = new doc.defaultView.Image();
    picture.onload = () => {
      if (hero.dataset.jjSeason === season) hero.dataset.jjSeasonPhoto = 'ready';
    };
    if (season === 'christmas') {
      picture.onerror = () => {
        if (hero.dataset.jjSeason !== season) return;
        // The first Christmas version is still available as a safe fallback.
        const fallback = new doc.defaultView.Image();
        fallback.onload = () => {
          if (hero.dataset.jjSeason === season) hero.dataset.jjSeasonPhoto = 'fallback';
        };
        fallback.src = new URL('./assets/hero-navidad.webp', import.meta.url).href;
      };
    }
    picture.src = new URL('./assets/' + PHOTOS[season], import.meta.url).href;
  }
  hero.querySelector('.jj-season-particles')?.remove();
  if (season === 'original' || season === 'summer') return;
  const layer = doc.createElement('div');
  layer.className = 'jj-season-particles';
  layer.setAttribute('aria-hidden', 'true');
  const christmas = season === 'christmas';
  if (christmas) layer.id = 'jj-snow-layer';
  const count = christmas ? 44 : 12;
  for (let n = 0; n < count; n++) {
    const particle = doc.createElement('i');
    const duration = 7 + ((n * 17) % 70) / 10;
    particle.style.setProperty('--x', ((n * 37 + 5) % 97) + '%');
    particle.style.setProperty('--y', ((n * 61 + 8) % 95) + '%');
    particle.style.setProperty('--size', (3 + n % 6) + 'px');
    particle.style.setProperty('--drift', ((n % 2 ? -1 : 1) * (12 + n % 5 * 9)) + 'px');
    particle.style.setProperty('--delay', christmas ? (-duration * ((n * 13 + 3) % 43) / 43) + 's' : (-n % 7 * 0.53) + 's');
    particle.style.setProperty('--duration', duration + 's');
    particle.style.setProperty('--angle', (n * 23 % 150) + 'deg');
    layer.append(particle);
  }
  hero.prepend(layer);
  if (christmas) addChristmasDetails(hero);
}

if (typeof document !== 'undefined') {
  const update = () => applySeason(document.querySelector('.hero'));
  update();
  // Refresh if the page remains open overnight; no network or tracking.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  window.setInterval(update, 60_000);
}
