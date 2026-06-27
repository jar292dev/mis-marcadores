// bookmarks.js — modales de carpeta/marcador usando la API REST
(function () {
  'use strict';
  if (!window.api) return;

  var folderOverlay = document.getElementById('folder-modal');
  var bookmarkOverlay = document.getElementById('bookmark-modal');
  if (!folderOverlay || !bookmarkOverlay) return;

  var fForm = folderOverlay.querySelector('#folder-form');
  var fId = folderOverlay.querySelector('#folder-id');
  var fParent = folderOverlay.querySelector('#folder-parent');
  var fName = folderOverlay.querySelector('#folder-name');
  var fDesc = folderOverlay.querySelector('#folder-description');
  var fColor = folderOverlay.querySelector('#folder-color');
  var fTags = folderOverlay.querySelector('#folder-tags');
  var fTitle = folderOverlay.querySelector('#folder-modal-title');

  var bForm = bookmarkOverlay.querySelector('#bookmark-form');
  var bId = bookmarkOverlay.querySelector('#bookmark-id');
  var bFolderHidden = bookmarkOverlay.querySelector('#bookmark-folder-id');
  var bFolderSelect = bookmarkOverlay.querySelector('#bookmark-folder-select');
  var bTitle = bookmarkOverlay.querySelector('#bookmark-title');
  var bUrl = bookmarkOverlay.querySelector('#bookmark-url');
  var bDesc = bookmarkOverlay.querySelector('#bookmark-description');
  var bTags = bookmarkOverlay.querySelector('#bookmark-tags');
  var bQuick = bookmarkOverlay.querySelector('#bookmark-quick');
  var bTitleEl = bookmarkOverlay.querySelector('#bookmark-modal-title');

  function extraFolderId() {
    var m = /[?&]folder_id=([^&]+)/.exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function openFolder(id, parentId) {
    fId.value = id === 'new' ? '' : id;
    fTitle.textContent = id === 'new' ? 'Nueva carpeta' : 'Editar carpeta';
    fName.value = '';
    fDesc.value = '';
    fColor.value = '';
    fTags.value = '';
    fParent.value = parentId !== undefined ? parentId : extraFolderId();
    folderOverlay.removeAttribute('hidden');
    fName.focus();
    if (id !== 'new') {
      window
        .api('GET', '/api/bookmarks/folders/' + id)
        .then(function (r) {
          var f = r.data;
          fName.value = f.name || '';
          fDesc.value = f.description || '';
          fColor.value = f.color || '';
          fTags.value = (f.tags || []).join(', ');
          fParent.value = f.parent_id || '';
        })
        .catch(function (err) {
          alert('No se pudo cargar la carpeta: ' + err.message);
          closeFolder();
        });
    }
  }
  function closeFolder() {
    folderOverlay.setAttribute('hidden', '');
  }

  function loadAllFolderOptions() {
    return window.api('GET', '/api/bookmarks/folders').then(function (r) {
      var folders = r.data || [];
      var opts = '<option value="">Sin carpeta</option>';
      folders.forEach(function (f) {
        opts += '<option value="' + f.id + '">' + f.name + '</option>';
      });
      bFolderSelect.innerHTML = opts;
    });
  }

  function openBookmark(id, folderId) {
    bId.value = id === 'new' ? '' : id;
    bTitleEl.textContent = id === 'new' ? 'Nuevo marcador' : 'Editar marcador';
    bTitle.value = '';
    bUrl.value = '';
    bDesc.value = '';
    bTags.value = '';
    bQuick.checked = false;
    var fid = folderId !== undefined && folderId !== '' ? folderId : extraFolderId();
    bFolderHidden.value = fid;
    loadAllFolderOptions().then(function () {
      if (fid) bFolderSelect.value = String(fid);
    });
    bookmarkOverlay.removeAttribute('hidden');
    bTitle.focus();
    if (id !== 'new') {
      window
        .api('GET', '/api/bookmarks/' + id)
        .then(function (r) {
          var b = r.data;
          bTitle.value = b.title || '';
          bUrl.value = b.url || '';
          bDesc.value = b.description || '';
          bTags.value = (b.tags || []).join(', ');
          bQuick.checked = Boolean(b.is_quick);
          bFolderHidden.value = b.folder_id || '';
          if (b.folder_id) bFolderSelect.value = String(b.folder_id);
        })
        .catch(function (err) {
          alert('No se pudo cargar el marcador: ' + err.message);
          closeBookmark();
        });
    }
  }
  function closeBookmark() {
    bookmarkOverlay.setAttribute('hidden', '');
  }

  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-open-folder-modal]');
    if (f) {
      var pid = f.getAttribute('data-parent-id') || '';
      openFolder(f.getAttribute('data-open-folder-modal'), pid);
    }
    var b = e.target.closest('[data-open-bookmark-modal]');
    if (b) {
      var fid = b.getAttribute('data-folder-id') || '';
      openBookmark(b.getAttribute('data-open-bookmark-modal'), fid);
    }
    if (e.target.closest('[data-close-folder-modal]')) closeFolder();
    if (e.target.closest('[data-close-bookmark-modal]')) closeBookmark();
  });

  fForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var tags = fTags.value
      .split(',')
      .map(function (t) {
        return t.trim();
      })
      .filter(Boolean);
    var payload = {
      name: fName.value.trim(),
      description: fDesc.value || undefined,
      color: fColor.value || undefined,
      parent_id: fParent.value ? Number(fParent.value) : null,
      tags: tags,
    };
    var id = fId.value;
    var p = id
      ? window.api('PATCH', '/api/bookmarks/folders/' + id, payload)
      : window.api('POST', '/api/bookmarks/folders', payload);
    p.then(function () {
      window.location.reload();
    }).catch(function (err) {
      alert('Error al guardar carpeta: ' + err.message);
    });
  });

  bForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var tags = bTags.value
      .split(',')
      .map(function (t) {
        return t.trim();
      })
      .filter(Boolean);
    var folderId = bFolderSelect.value ? Number(bFolderSelect.value) : null;
    var payload = {
      title: bTitle.value.trim(),
      url: bUrl.value.trim(),
      description: bDesc.value || undefined,
      folder_id: folderId,
      tags: tags,
      is_quick: bQuick.checked,
    };
    var id = bId.value;
    var p = id
      ? window.api('PATCH', '/api/bookmarks/' + id, payload)
      : window.api('POST', '/api/bookmarks', payload);
    p.then(function () {
      window.location.reload();
    }).catch(function (err) {
      alert('Error al guardar marcador: ' + err.message);
    });
  });
})();
