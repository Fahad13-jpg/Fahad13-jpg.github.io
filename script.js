const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Theme */
const themeBtn = $('#theme');
function paintTheme() {
  const dark = root.dataset.theme === 'dark';
  $('use', themeBtn).setAttribute('href', dark ? '#i-moon' : '#i-sun');
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  $('meta[name=theme-color]').content = dark ? '#0a0a0c' : '#f8f9fa';
}
themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  paintTheme();
});
paintTheme();

/* Navigation */
const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
});
const links = $$('a', menu);
const targets = links.map((a) => $(a.hash));
function onScroll() {
  nav.classList.toggle('stuck', scrollY > 30);
  let now = -1;
  targets.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) now = i; });
  if (innerHeight + scrollY >= root.scrollHeight - 4) now = targets.length - 1;
  links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Reveal on scroll */
const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
$$('.reveal').forEach((el) => seen.observe(el));

/* Typing headline */
if (!calm) {
  const roles = ['AI Automation Developer', 'Django Web Developer', 'RAG and AI Agent Builder', 'Python Backend Developer'];
  const out = $('#typed');
  let r = 0, n = roles[0].length, erasing = true;
  const tick = () => {
    n += erasing ? -1 : 1;
    out.textContent = roles[r].slice(0, n);
    let wait = erasing ? 35 : 75;
    if (!erasing && n === roles[r].length) { erasing = true; wait = 2400; }
    else if (erasing && n === 0) { erasing = false; r = (r + 1) % roles.length; wait = 350; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 2600);
}

/* Screenshot galleries */
$$('.gallery:not(.media)').forEach((g) => {
  const main = $('.stage img', g), thumbs = $$('.thumbs button', g);
  thumbs.forEach((b) => b.addEventListener('click', () => {
    main.src = b.dataset.src;
    main.alt = b.dataset.alt;
    thumbs.forEach((t) => t.setAttribute('aria-pressed', t === b));
    if (!calm) main.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
  }));
});

/* Project videos and photos */
const viewer = $('#viewer');
$$('.media').forEach((g) => {
  const video = $('video', g), play = $('.play', g), thumbs = $$('.thumbs button', g);
  video.controls = false;
  play.addEventListener('click', () => { video.play().catch(() => {}); video.focus({ preventScroll: true }); });
  video.addEventListener('play', () => {
    video.controls = true; play.hidden = true;
    $$('.media video').forEach((v) => { if (v !== video) v.pause(); });
  });
  video.addEventListener('ended', () => { video.controls = false; play.hidden = false; video.load(); });
  thumbs.forEach((b) => b.addEventListener('click', () => {
    const show = b.dataset.show;
    if (show !== 'video') video.pause();
    video.hidden = show !== 'video';
    play.hidden = show !== 'video' || video.controls;
    $$('.zoom', g).forEach((a) => { a.hidden = a.dataset.of !== show; });
    thumbs.forEach((t) => t.setAttribute('aria-pressed', t === b));
  }));
  $$('.zoom', g).forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const big = $('img', viewer);
    big.src = a.href; big.alt = $('img', a).alt;
    viewer.showModal();
  }));
});
viewer.addEventListener('click', () => viewer.close());

/* Project filter */
const filters = $$('[data-filter]'), groups = $$('[data-group]');
function showGroup(name) {
  groups.forEach((g) => {
    g.hidden = name !== 'all' && g.dataset.group !== name;
    if (g.hidden) $$('video', g).forEach((v) => v.pause());
  });
  filters.forEach((f) => f.dataset.filter === name ? f.setAttribute('aria-current', 'true') : f.removeAttribute('aria-current'));
}
filters.forEach((f) => f.addEventListener('click', (e) => {
  e.preventDefault();
  showGroup(f.dataset.filter);
  const top = $('#projects').getBoundingClientRect().top + scrollY + 40;
  if (scrollY > top) scrollTo({ top, behavior: 'instant' });
}));
showGroup('all');

/* Dashed line that winds down the page */
const sky = $('#atmosphere');
function drawLine() {
  const w = root.clientWidth, h = document.body.offsetHeight, steps = Math.max(4, Math.round(h / 520)), gap = h / steps;
  const wave = (phase, reach) => {
    const x = (i) => w * (.5 + reach * Math.sin(i * 1.25 + phase));
    let d = `M${x(0)} 0`;
    for (let i = 1; i <= steps; i++) d += `C${x(i - 1)} ${(i - .5) * gap} ${x(i)} ${(i - .5) * gap} ${x(i)} ${i * gap}`;
    return d;
  };
  const move = (s) => calm ? '' : `style="animation:flow ${s}s linear infinite"`;
  sky.innerHTML = `<svg><path d="${wave(.4, .34)}" stroke="#7c3aed" stroke-opacity=".28" stroke-width="3" stroke-dasharray="20 15" ${move(24)}/><path d="${wave(2.2, .26)}" stroke="#22d3ee" stroke-opacity=".16" stroke-width="2" stroke-dasharray="8 20" ${move(36)}/></svg>`;
}
let queued;
new ResizeObserver(() => { clearTimeout(queued); queued = setTimeout(drawLine, 150); }).observe(document.body);

/* Glow that follows the mouse. It stops updating once it catches up. */
if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const glow = $('#spotlight');
  let x = innerWidth / 2, y = innerHeight * .4, tx = x, ty = y, running = false;
  const step = () => {
    x += (tx - x) * .12; y += (ty - y) * .12;
    glow.style.transform = `translate(${x}px, ${y}px)`;
    running = Math.abs(tx - x) + Math.abs(ty - y) > .5;
    if (running) requestAnimationFrame(step);
  };
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
}

/* Contact */
const EMAIL = 'mohmmadfahad53408@gmail.com';
$('#copy').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Copied'; }
  catch (err) { b.textContent = 'Select it'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 2000);
});
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = f.get('name'), topic = f.get('topic'), text = f.get('message');
  if (e.submitter?.value === 'email') {
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${topic} from ${name}`)}&body=${encodeURIComponent(text)}`;
    $('#note').textContent = `If nothing opened, write to ${EMAIL} instead.`;
  } else {
    open(`https://wa.me/923175153405?text=${encodeURIComponent(`Hi Fahad, I'm ${name}. ${topic}: ${text}`)}`, '_blank', 'noopener');
    $('#note').textContent = 'WhatsApp opened in a new tab. Press send there.';
  }
});

/* Video covers: load each one only when its video is close to the screen */
(() => {
  const vids = $$('video[data-poster]');
  const show = (v) => { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); };
  if (!('IntersectionObserver' in window)) { vids.forEach(show); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
  }), { rootMargin: '400px 0px' });
  vids.forEach((v) => io.observe(v));
})();
