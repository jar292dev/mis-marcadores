// app.js — utilidades comunes cliente
(function () {
  'use strict';

  // CSRF-lite vía same-origin + cookie; fetch incluye cookies por defecto.
  async function api(method, url, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `${res.status} ${res.statusText}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    if (res.status === 204) return null;
    return res.text();
  }

  // Construye una URL conservando los query params actuales y aplicando overrides.
  // Si un override es null/undefined, se elimina el parámetro.
  window.buildQuery = function (overrides) {
    var params = new URLSearchParams(window.location.search);
    overrides = overrides || {};
    Object.keys(overrides).forEach(function (k) {
      var v = overrides[k];
      if (v === null || v === undefined || v === '') params.delete(k);
      else params.set(k, v);
    });
    var qs = params.toString();
    return qs ? '?' + qs : '';
  };

  window.api = api;

  // Cerrar modales con Esc
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal-overlay:not([hidden])').forEach(function (m) {
      m.setAttribute('hidden', '');
    });
    document.querySelectorAll('.dropdown.open').forEach(function (d) {
      d.classList.remove('open');
    });
  });

  // Cerrar modal al click fuera
  document.addEventListener('click', function (e) {
    if (!e.target.classList || !e.target.classList.contains('modal-overlay')) return;
    e.target.setAttribute('hidden', '');
  });

  // Dropdown de perfil en navbar
  document.addEventListener('click', function (e) {
    var toggle = e.target.closest('[data-dropdown-toggle]');
    var dropdown = e.target.closest('[data-dropdown]');
    if (toggle) {
      e.preventDefault();
      var parent = toggle.closest('[data-dropdown]');
      var isOpen = parent.classList.contains('open');
      document.querySelectorAll('.dropdown.open').forEach(function (d) {
        if (d !== parent) d.classList.remove('open');
      });
      parent.classList.toggle('open', !isOpen);
      toggle.setAttribute('aria-expanded', String(!isOpen));
      return;
    }
    if (!dropdown) {
      document.querySelectorAll('.dropdown.open').forEach(function (d) {
        d.classList.remove('open');
      });
      document.querySelectorAll('[data-dropdown-toggle]').forEach(function (t) {
        t.setAttribute('aria-expanded', 'false');
      });
    }
  });
})();
