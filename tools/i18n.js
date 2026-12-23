#!/usr/bin/env node
/* Language tables for the website, the builder and the designs.

   node tools/i18n.js extract        find every Gujarati text in the sources → i18n/keys.tsv
                                     and the per-design word lists → public/js/design-words.js
   node tools/i18n.js todo <lang>    texts that <lang> does not have yet → i18n/todo-<lang>.tsv
   node tools/i18n.js build          i18n/src/<lang>.tsv → public/i18n/<lang>.js
   node tools/i18n.js status         how much of each language is done

   A translation file is "hash<TAB>translation", one per line. \n inside a text is written as \n.
   The hash is KK.i18n.hash of the Gujarati text with its numbers replaced by {0}, {1} … */
'use strict';
const fs = require('fs');
const path = require('path');
const I = require('../public/js/i18n.js');

const ROOT = path.join(__dirname, '..');
const P = (...a) => path.join(ROOT, ...a);
const GUJ = /[\u0A80-\u0AFF]/;

/* ---------- reading sources ---------- */
function walkDir(dir, re, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) { if (!/node_modules|build|assets|fonts|images|music/.test(f)) walkDir(p, re, out); }
    else if (re.test(f)) out.push(p);
  }
  return out;
}

/* String literals of JavaScript/TypeScript (comments and regular expressions skipped). */
function jsStrings(src) {
  const out = [];
  let i = 0, prev = '';
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
    if (c === '/' && /[(,=:[!&|?{};+\-*%<>~^]|^$|return$|typeof$/.test(prev)) {
      /* a regular expression */
      i++; let cls = false;
      while (i < n) { const d = src[i]; if (d === '\\') { i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; else if (d === '\n') break; i++; }
      i++; while (/[a-z]/.test(src[i] || '')) i++;
      prev = ')'; continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1, s = '';
      while (j < n && src[j] !== c) {
        if (src[j] === '\\') { const e = src[j + 1]; s += e === 'n' ? '\n' : e === 't' ? '\t' : e === 'u' ? String.fromCharCode(parseInt(src.substr(j + 2, 4), 16)) : e; j += e === 'u' ? 6 : 2; continue; }
        if (c === '`' && src[j] === '$' && src[j + 1] === '{') {
          /* template literal: keep the literal parts */
          let depth = 1; j += 2; out.push(s); s = '';
          while (j < n && depth) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
          continue;
        }
        s += src[j]; j++;
      }
      out.push(s);
      i = j + 1; prev = 'x'; continue;
    }
    if (!/\s/.test(c)) prev = /[\w$]/.test(c) ? (/[\w$]/.test(prev.slice(-1)) ? prev + c : c) : c;
    i++;
  }
  return out;
}
/* JSX text between tags */
function jsxText(src) {
  const out = [];
  src.replace(/>([^<>{}]*[\u0A80-\u0AFF][^<>{}]*)</g, (m, t) => { out.push(t); return m; });
  src.replace(/>([^<>{}]*[\u0A80-\u0AFF][^<>{}]*)\{/g, (m, t) => { out.push(t); return m; });
  src.replace(/\}([^<>{}]*[\u0A80-\u0AFF][^<>{}]*)</g, (m, t) => { out.push(t); return m; });
  return out;
}
function decodeEntities(s) { return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"); }
function htmlStrings(src) {
  const out = [];
  src = src.replace(/<!--[\s\S]*?-->/g, '');
  src.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (m, js) => { out.push(...jsStrings(js)); return ''; });
  const body = src.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  body.replace(/>([^<]+)</g, (m, t) => { out.push(decodeEntities(t)); return m; });
  body.replace(/\s(?:placeholder|title|aria-label|alt|content|data-label)="([^"]*)"/g, (m, t) => { out.push(decodeEntities(t)); return m; });
  return out;
}
function stringsOf(file) {
  const src = fs.readFileSync(file, 'utf8');
  if (/\.html$/.test(file)) return htmlStrings(src);
  const s = jsStrings(src);
  if (/\.tsx$/.test(file)) s.push(...jsxText(src));
  return s;
}
/* a text → the keys it needs (each line, each " · " half is kept whole) */
function keysOf(s) {
  if (!GUJ.test(s)) return [];
  if (/\\b|\\\.|(\|[^|]*){4}/.test(s)) return []; /* a regular expression written as text */
  /* pieces of HTML inside a string: only the text between the tags */
  if (/<\/?[a-z][^>]*>|^[^<>]*>/i.test(s)) return s.split(/<\/?[a-z][^>]*>|<[a-z][^>]*$|^[^<>]*?>/i).flatMap(keysOf);
  return s.split('\n').map(l => l.replace(/\s+/g, ' ')).filter(l => GUJ.test(l)).map(l => I.key(l.trim())).filter(k => GUJ.test(k));
}

const UI_FILES = () => [
  ...['index.html', 'editor.html', 'demo.html', 'admin.html'].map(f => P('public', f)),
  ...fs.readdirSync(P('public/js')).filter(f => /\.js$/.test(f) && !/^(i18n|design-words)\.js$/.test(f)).map(f => P('public/js', f)),
  P('worker/index.js')
];
const DESIGN_FILES = () => {
  const out = {};
  for (const d of fs.readdirSync(P('public/designs'))) {
    const dir = P('public/designs', d);
    if (!fs.statSync(dir).isDirectory()) continue;
    const files = walkDir(dir, /\.(html|js)$/).filter(f => !/build[\\/]/.test(f));
    if (d === 'atelier') files.push(...walkDir(P('designs-src/atelier/src'), /\.(ts|tsx)$/).filter(f => !/config[\\/]wedding\.ts$/.test(f)));
    out[d] = files;
  }
  return out;
};

function extract() {
  const keys = new Map(); /* key → Set(files) */
  const put = (k, f) => { if (!keys.has(k)) keys.set(k, new Set()); keys.get(k).add(f); };
  for (const f of UI_FILES()) for (const s of stringsOf(f)) for (const k of keysOf(s)) put(k, path.relative(ROOT, f));
  const words = {};
  const designs = DESIGN_FILES();
  for (const d of Object.keys(designs)) {
    const set = new Set();
    for (const f of designs[d]) for (const s of stringsOf(f)) for (const k of keysOf(s)) { put(k, path.relative(ROOT, f)); set.add(k); }
    words[d] = [...set].map(k => I.hash(k));
  }
  /* hash collisions would mix two texts */
  const seen = new Map();
  for (const k of keys.keys()) { const h = I.hash(k); if (seen.has(h) && seen.get(h) !== k) throw new Error('hash collision: ' + k + ' / ' + seen.get(h)); seen.set(h, k); }
  fs.mkdirSync(P('i18n/src'), { recursive: true });
  const rows = [...keys.entries()].map(([k, fs_]) => [I.hash(k), esc(k), [...fs_].map(f => path.basename(f)).join(',')]);
  fs.writeFileSync(P('i18n/keys.tsv'), rows.map(r => r.join('\t')).join('\n') + '\n');
  fs.writeFileSync(P('public/js/design-words.js'),
    '/* Made by tools/i18n.js: the words each design shows by itself (not typed by the customer). */\n' +
    '(function (root) {\n  var W = ' + JSON.stringify(words) + ';\n' +
    "  if (typeof module === 'object' && module && module.exports) module.exports = W;\n  else { root.KK = root.KK || {}; root.KK.designWords = W; }\n})(typeof window !== 'undefined' ? window : this);\n");
  console.log(keys.size + ' texts, ' + [...keys.keys()].reduce((a, k) => a + k.length, 0) + ' characters');
  for (const d of Object.keys(words)) console.log('  ' + d + ': ' + words[d].length);
}

function esc(s) { return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t'); }
function unesc(s) { return s.replace(/\\(.)/g, (m, c) => c === 'n' ? '\n' : c === 't' ? '\t' : c); }
function readKeys() { return fs.readFileSync(P('i18n/keys.tsv'), 'utf8').split('\n').filter(Boolean).map(l => { const [h, k, f] = l.split('\t'); return { h, k: unesc(k), f }; }); }
function readLang(lang) {
  const out = {};
  const f = P('i18n/src', lang + '.tsv');
  if (!fs.existsSync(f)) return out;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim() || l[0] === '#') continue;
    const t = l.indexOf('\t');
    if (t < 0) { console.warn(lang + ': bad line: ' + l.slice(0, 60)); continue; }
    out[l.slice(0, t).trim()] = unesc(l.slice(t + 1));
  }
  return out;
}
/* "ગુજરાતી · English" → English, for English only */
function autoEnglish(k) { const m = /^.*[\u0A80-\u0AFF].*? · ([^\u0A80-\u0AFF]+)$/.exec(k); return m ? m[1].trim() : null; }

function todo(lang) {
  const have = readLang(lang);
  const rows = readKeys().filter(r => have[r.h] == null && !(lang === 'en' && autoEnglish(r.k)));
  fs.writeFileSync(P('i18n', 'todo-' + lang + '.tsv'), rows.map(r => r.h + '\t' + esc(r.k)).join('\n') + '\n');
  console.log(lang + ': ' + rows.length + ' to do → i18n/todo-' + lang + '.tsv');
}

function build() {
  const keys = readKeys(), known = new Set(keys.map(r => r.h));
  fs.mkdirSync(P('public/i18n'), { recursive: true });
  for (const l of I.LANGS) {
    const lang = l[0];
    if (lang === 'gu') continue;
    const t = readLang(lang);
    const auto = {};
    if (lang === 'en') for (const r of keys) if (t[r.h] == null) { const a = autoEnglish(r.k); if (a) t[r.h] = auto[r.h] = a; }
    const used = {};
    let bad = 0;
    for (const r of keys) if (t[r.h] != null) {
      /* every {n} of the Gujarati must stay */
      /* every {n} of a translation must be in the Gujarati; names ({n} of a template) must all stay */
      const need = r.k.match(/\{\d+\}/g) || [], got = t[r.h].match(/\{\d+\}/g) || [];
      const wrong = got.filter(x => need.indexOf(x) < 0);
      const lost = /[^\d]\{0\}|^\{0\}/.test(r.k) && !/\d/.test(r.k.replace(/\{\d+\}/g, '')) && auto[r.h] == null ? need.filter(x => got.indexOf(x) < 0) : [];
      if (wrong.length) { bad++; console.warn(lang + ' ' + r.h + ': {n} differ: ' + r.k.slice(0, 50) + ' → ' + t[r.h].slice(0, 50)); }
      used[r.h] = t[r.h];
    }
    const extra = Object.keys(t).filter(h => !known.has(h)).length;
    fs.writeFileSync(P('public/i18n', lang + '.js'),
      '/* ' + l[2] + ' — made by tools/i18n.js from i18n/src/' + lang + '.tsv */\n' +
      '(function (r) { var t = ' + JSON.stringify(used) + ";\n" +
      "if (typeof module === 'object' && module && module.exports) module.exports = t; else r.KK.i18n.add('" + lang + "', t); })(typeof window !== 'undefined' ? window : this);\n");
    console.log(lang + ': ' + Object.keys(used).length + '/' + keys.length + (extra ? ' (' + extra + ' old)' : '') + (bad ? ' ' + bad + ' with number problems' : ''));
  }
}

function status() {
  const keys = readKeys();
  for (const l of I.LANGS) {
    if (l[0] === 'gu') continue;
    const t = readLang(l[0]);
    const n = keys.filter(r => t[r.h] != null || (l[0] === 'en' && autoEnglish(r.k))).length;
    console.log(l[0].padEnd(4) + String(Math.round(n * 100 / keys.length)).padStart(3) + '%  ' + n + '/' + keys.length + '  ' + l[2]);
  }
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'extract') extract();
else if (cmd === 'todo') todo(arg);
else if (cmd === 'build') build();
else if (cmd === 'status') status();
else console.log('usage: node tools/i18n.js extract | todo <lang> | build | status');
module.exports = { readKeys, readLang };
