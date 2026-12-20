/* Local storage of projects in the browser (IndexedDB, with a localStorage fallback).
   Photos are stored inside each project, so a project can hold many megabytes. */
(function (KK) {
  'use strict';
  var DB = 'kankotri-builder', STORE = 'projects', db = null, useLS = false;

  function openDB() {
    if (db || useLS) return Promise.resolve(db);
    return new Promise(function (res) {
      try {
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: 'id' }); };
        r.onsuccess = function () { db = r.result; res(db); };
        r.onerror = function () { useLS = true; res(null); };
      } catch (e) { useLS = true; res(null); }
    });
  }
  function tx(mode, fn) {
    return openDB().then(function () {
      if (useLS) return fn(null);
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), st = t.objectStore(STORE), out;
        var r = fn(st);
        if (r && 'onsuccess' in r) r.onsuccess = function () { out = r.result; };
        t.oncomplete = function () { res(out); };
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error || new Error('aborted')); };
      });
    });
  }

  function readIndex() { try { return JSON.parse(localStorage.getItem('kk_index') || '[]'); } catch (e) { return []; } }
  function writeIndex(ix) { try { localStorage.setItem('kk_index', JSON.stringify(ix)); } catch (e) { } }
  function touchIndex(p) {
    var ix = readIndex().filter(function (x) { return x.id !== p.id; });
    ix.unshift({ id: p.id, name: p.name, updatedAt: p.updatedAt });
    writeIndex(ix);
  }

  KK.store = {
    save: function (p) {
      p.updatedAt = Date.now();
      var copy = JSON.parse(JSON.stringify(p));
      return tx('readwrite', function (st) {
        if (!st) { localStorage.setItem('kk_p_' + p.id, JSON.stringify(copy)); return null; }
        return st.put(copy);
      }).then(function () { touchIndex(p); KK.store.setCurrent(p.id); });
    },
    load: function (id) {
      return tx('readonly', function (st) {
        if (!st) { var s = localStorage.getItem('kk_p_' + id); return s ? JSON.parse(s) : null; }
        return st.get(id);
      }).then(function (r) { return r || null; });
    },
    remove: function (id) {
      writeIndex(readIndex().filter(function (x) { return x.id !== id; }));
      return tx('readwrite', function (st) {
        if (!st) { localStorage.removeItem('kk_p_' + id); return null; }
        return st.delete(id);
      });
    },
    list: function () { return readIndex(); },
    current: function () { return localStorage.getItem('kk_current'); },
    setCurrent: function (id) { try { localStorage.setItem('kk_current', id); } catch (e) { } },
    usage: function () {
      if (navigator.storage && navigator.storage.estimate) return navigator.storage.estimate();
      return Promise.resolve(null);
    },
    /* Custom themes saved by the user. */
    themes: function () { try { return JSON.parse(localStorage.getItem('kk_themes') || '[]'); } catch (e) { return []; } },
    saveThemes: function (list) { localStorage.setItem('kk_themes', JSON.stringify(list)); }
  };
})(window.KK = window.KK || {});
