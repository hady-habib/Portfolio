(() => {
  const $ = (s) => document.querySelector(s);
  const T = JSON.parse($('#t').textContent);

  // Dark / light
  const themeButton = $('.theme');
  const setTheme = (t) => {
    document.body.dataset.theme = t;
    themeButton.textContent = t === 'dark' ? T.light : T.dark;
    try { localStorage.setItem('s11', t); } catch (e) {}
  };
  themeButton.addEventListener('click', () => setTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark'));
  setTheme(document.body.dataset.theme || 'light');

  // Mobile menu
  const bar = $('.bar'), menu = $('.menu');
  if (menu) {
    const toggle = (open) => { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
    menu.addEventListener('click', () => toggle(!bar.classList.contains('open')));
    $('.nav').addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { toggle(false); menu.focus(); } });
    document.addEventListener('click', (e) => { if (!bar.contains(e.target)) toggle(false); });
  }

  // Knowledge filters (the cards themselves are already in the HTML)
  const filters = $('#f');
  if (filters) {
    filters.hidden = false;
    filters.addEventListener('click', (e) => {
      const type = e.target.closest('[data-t]')?.dataset.t;
      if (!type) return;
      filters.querySelectorAll('.filter').forEach((el) => {
        const on = el.dataset.t === type;
        el.classList.toggle('active', on);
        el.setAttribute('aria-pressed', on);
      });
      let first = true;
      document.querySelectorAll('#s .item').forEach((el) => {
        const ok = type === 'all' || el.dataset.type === type;
        el.hidden = !ok;
        el.classList.toggle('is-featured', ok && first);
        if (ok) first = false;
      });
    });
  }

  // Inquiry form: opens WhatsApp, stores nothing
  const form = $('#cform');
  if (form) {
    const note = $('#cnote');
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('click', (e) => {
      if (!e.target.closest('button[data-via]') || form.w.value) return;
      const name = form.n.value.trim(), message = form.m.value.trim();
      note.className = 'cform__note' + (name && message ? '' : ' err');
      note.textContent = name && message ? T.opening : T.missing;
      if (!name || !message) return;
      const body = `${T.hello}\n\n${message}\n\n— ${name}\n${T.topic}: ${form.t.value}`;
      window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    });
  }
})();
