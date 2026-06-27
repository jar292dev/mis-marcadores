// notes.js — modal CRUD usando la API REST
(function () {
  'use strict';
  if (!window.api) return;

  var overlay = document.getElementById('note-modal');
  if (!overlay) return;

  var form = overlay.querySelector('#note-form');
  var idField = overlay.querySelector('#note-id');
  var titleField = overlay.querySelector('#note-title');
  var bodyField = overlay.querySelector('#note-body');
  var titleEl = overlay.querySelector('#note-modal-title');
  var cache = {};

  function open(id) {
    idField.value = id === 'new' ? '' : id;
    titleEl.textContent = id === 'new' ? 'Nueva nota' : 'Editar nota';
    titleField.value = '';
    bodyField.value = '';
    overlay.removeAttribute('hidden');
    titleField.focus();
    if (id !== 'new') loadNote(id);
  }
  function close() {
    overlay.setAttribute('hidden', '');
  }

  function loadNote(id) {
    window
      .api('GET', `/api/notes/${id}`)
      .then(function (r) {
        var n = r.data;
        cache[n.id] = n;
        titleField.value = n.title;
        bodyField.value = n.body;
      })
      .catch(function (err) {
        alert('No se pudo cargar la nota: ' + err.message);
        close();
      });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-note-modal]');
    if (t) {
      open(t.getAttribute('data-open-note-modal'));
    }
    if (e.target.closest('[data-close-note-modal]')) close();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var payload = { title: titleField.value.trim(), body: bodyField.value };
    var id = idField.value;
    var p = id
      ? window.api('PATCH', `/api/notes/${id}`, payload)
      : window.api('POST', '/api/notes', payload);
    p.then(function () {
      window.location.reload();
    }).catch(function (err) {
      alert('Error al guardar: ' + err.message);
    });
  });
})();
