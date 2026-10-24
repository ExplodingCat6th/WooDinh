(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  const header = document.querySelector('.site-header');
  const toggle = header && header.querySelector('.nav-toggle');
  if (toggle) {
    const desktop = window.matchMedia('(min-width: 768px)');
    const label = toggle.querySelector('span');
    const inertTargets = () => document.querySelectorAll('main, .site-footer, .skip-link');

    const setOpen = (open, { restoreFocus = false } = {}) => {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Close' : 'Menu';
      document.documentElement.style.overflow = open ? 'hidden' : '';
      inertTargets().forEach(el => { el.inert = open; });
      if (open) header.querySelector('.nav-link').focus();
      else if (restoreFocus) toggle.focus();
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    header.addEventListener('keydown', e => {
      if (e.key === 'Escape' && header.classList.contains('is-open')) setOpen(false, { restoreFocus: true });
    });
    header.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => setOpen(false)));
    desktop.addEventListener('change', e => { if (e.matches) setOpen(false); });
    // Back/forward cache can restore the page with the overlay open.
    window.addEventListener('pageshow', () => setOpen(false));
  }

  /* ---------- Scroll reveal: bands stage in, staggered ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const TRAVEL = 10, STAGGER = 70;
    const bands = Array.from(document.querySelectorAll('main > *'));
    bands.forEach((band, i) => {
      band.style.setProperty('--rv-travel', (band.hasAttribute('data-fade') ? 0 : TRAVEL) + 'px');
      band.dataset.rvIndex = String(Math.min(i, 3));
      band.classList.add('rv');
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        // Bands already scrolled past (e.g. restored scroll position) show at once.
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) return;
        const band = entry.target;
        band.style.animationDelay = (Number(band.dataset.rvIndex) * STAGGER) + 'ms';
        band.classList.add('rv-in');
        io.unobserve(band);
      });
    }, { threshold: 0 });
    bands.forEach(b => io.observe(b));
  }

  /* ---------- Project detail: lightbox ---------- */
  const trigger = document.querySelector('[data-lightbox-trigger]');
  const dialog = document.querySelector('dialog.lightbox');
  if (trigger && dialog && typeof dialog.showModal === 'function') {
    const body = dialog.querySelector('.lightbox__body');
    trigger.addEventListener('click', () => {
      const photo = trigger.querySelector('.photo').cloneNode(true);
      photo.querySelector('.photo-button__hint')?.remove();
      // Keep the photo's own shape — upright shots must not be forced into a 16:9 crop.
      photo.style.setProperty('--ratio', getComputedStyle(trigger).getPropertyValue('--ratio').trim() || '16/9');
      body.replaceChildren(photo);
      dialog.showModal();
    });
    dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close());
    // The dialog has no padding, so a click that lands on the dialog element itself is a click on the scrim.
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById('enquiry-form');
  if (form) {
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const rules = {
      name: v => v.trim() ? '' : 'Enter your name.',
      email: v => EMAIL.test(v.trim()) ? '' : 'Enter a valid email address.',
      message: v => v.trim() ? '' : 'Tell John a little about the piece.',
    };
    const status = form.querySelector('.form__status');
    const submit = form.querySelector('button[type="submit"]');

    const check = input => {
      const message = rules[input.name](input.value);
      const error = document.getElementById(`${input.id}-error`);
      const hint = document.getElementById(`${input.id}-hint`);
      const ids = [hint && hint.id, message && error.id].filter(Boolean).join(' ');
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (ids) input.setAttribute('aria-describedby', ids); else input.removeAttribute('aria-describedby');
      error.textContent = message;
      error.hidden = !message;
      return !message;
    };

    const inputs = Object.keys(rules).map(name => form.elements[name]);
    inputs.forEach(input => {
      input.addEventListener('blur', () => { if (input.value || input.dataset.touched) { input.dataset.touched = '1'; check(input); } });
      input.addEventListener('input', () => { if (input.dataset.touched || input.getAttribute('aria-invalid') === 'true') check(input); });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      status.hidden = true;
      const results = inputs.map(input => { input.dataset.touched = '1'; return check(input); });
      const firstBad = inputs[results.indexOf(false)];
      if (firstBad) { firstBad.focus(); return; }
      if (form.elements.hp_field.value) { form.hidden = true; document.getElementById('enquiry-sent').hidden = false; return; } // bots get a silent fake success

      // With the Turnstile widget on the page, the check must have finished before sending.
      const widget = form.querySelector('.cf-turnstile');
      const token = widget && form.elements['cf-turnstile-response'] ? form.elements['cf-turnstile-response'].value : '';
      if (widget && !token) {
        status.textContent = 'One moment — checking that you are a person. Please press send again in a few seconds.';
        status.hidden = false;
        return;
      }

      const endpoint = form.getAttribute('action');
      submit.disabled = true;
      try {
        if (!endpoint) throw new Error('No enquiry endpoint configured');
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), message: form.elements.message.value.trim(), turnstileToken: token }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const done = document.getElementById('enquiry-sent');
        form.hidden = true;
        done.hidden = false;
        done.focus();
      } catch (err) {
        console.error(err);
        if (window.turnstile) window.turnstile.reset(); // a token works once
        status.textContent = 'Sorry — your enquiry could not be sent. Please try again in a moment.';
        status.hidden = false;
        submit.disabled = false;
      }
    });
  }
})();
