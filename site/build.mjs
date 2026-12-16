// Builds the website from the page sources and notation.mjs.
//
//   node site/build.mjs
//
// Each page becomes one self-contained file in the project root: math is
// typeset here with KaTeX, and the stylesheet, fonts, glossary and script are
// inlined. The build fails if a formula uses a symbol that has no entry in
// notation.mjs, or if a symbol or a term declared there is never used.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';
import { groups, modifiers, conventions, terms } from './notation.mjs';

const pages = [
  {
    key: 'index', src: 'content.html', out: 'index.html', nav: 'Framework', eqPrefix: '',
    title: 'Neural Networks and Training Dynamics',
    lede: 'A minimal formal framework for stating and proving things about how neural networks train.',
    cite: 'of the framework',
  },
  {
    key: 'examples', src: 'examples.html', out: 'examples.html', nav: 'Examples', eqPrefix: 'E',
    title: 'Examples',
    lede: 'Linear regression, a feed-forward network and a decoder-only transformer written as experiments in the framework, and a worked reduction.',
    cite: 'of the examples',
  },
];

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8');
const fail = (msg) => { console.error(`build failed: ${msg}`); process.exit(1); };
const pageOf = (key) => pages.find((p) => p.key === key) ?? fail(`unknown page "${key}"`);

// --- notation -> macros ------------------------------------------------------

const symbols = {};
const macros = {};
for (const group of groups) {
  for (const item of group.items) {
    if (symbols[item.id]) fail(`symbol "${item.id}" is declared twice`);
    symbols[item.id] = item;
    for (const form of item.forms) {
      const name = '\\' + form.m;
      if (macros[name]) fail(`macro ${name} is declared twice`);
      const data = `sym=${item.id}` + (form.mod ? `, mod=${form.mod}` : '');
      macros[name] = form.body ?? `\\htmlData{${data}}{${form.tex}}`;
    }
  }
}

// --- math --------------------------------------------------------------------

const usedAnywhere = new Set();
const termsUsed = new Set();
let used = new Set();   // symbols used in the text of the page being built
const problems = [];

// Characters that count as notation: letters and a few signs. Each must sit
// inside an element that carries a hover card.
const NOTATION = /[A-Za-z\u0370-\u03FF\u2113\u2192\u2207\u2202\u22A4\u2218\u223C\u2223\u2225]/u;

function checkCoverage(html, source) {
  const start = html.indexOf('<span class="katex-html"');
  const re = /<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g;
  re.lastIndex = start;
  const stack = [];
  let m;
  while ((m = re.exec(html))) {
    if (m[5] !== undefined) {
      const covered = stack.some((f) => f.sym);
      const words = stack.some((f) => f.words);
      const text = m[5].replace(/&(?:[a-z]+|#x?[0-9a-f]+);/gi, '');
      if (!covered && !words && NOTATION.test(text)) {
        problems.push(`"${text}" has no hover card in: ${source.trim()}`);
      }
    } else if (m[1]) {
      stack.pop();
    } else if (!m[4]) {
      const sym = /data-sym="([^"]+)"/.exec(m[3]);
      if (sym) { used.add(sym[1]); usedAnywhere.add(sym[1]); }
      stack.push({ sym: !!sym, words: /class="[^"]*\btext\b/.test(m[3]) });
    }
  }
}

const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function tex(source, displayMode, check = true) {
  let html;
  try {
    html = katex.renderToString(decode(source).trim(), {
      displayMode, macros: { ...macros }, trust: true, strict: 'ignore',
      throwOnError: true, output: 'htmlAndMathml',
    });
  } catch (err) {
    fail(`${err.message}\n  in: ${source.trim()}`);
  }
  if (check) checkCoverage(html, source);
  return html;
}

// Inline math keeps the punctuation that follows it on the same line, and a
// short formula is never broken across lines.
const renderMath = (s, check = true) => s
  .replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => tex(m, true, check))
  .replace(/\\\(([\s\S]*?)\\\)([,.;:!?)-]*)/g, (_, m, after) => {
    const html = tex(m, false, check);
    const visible = html.slice(html.indexOf('>', html.indexOf('class="katex-html"')) + 1)
      .replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/gi, 'x').replace(/[\u200b\u2061\u2062]/g, '');
    if (visible.length <= 20) return `<span class="nw">${html}${after}</span>`;
    return html + (after ? '\u2060' + after : '');
  });

// --- diagrams ------------------------------------------------------------------
//
// <figure class="dag"> describes the graph of an example, one item per line:
//
//   id kind lane row  caption  tex    a node. kind: data, param, op or loss.
//                                     lane: left (parameters), mid (the chain of
//                                     operations, read downwards) or right (data
//                                     read further down). Two or more spaces
//                                     separate the caption from the tex, and
//                                     ";;" in the tex starts a second line.
//   a -> b                            an edge: the node b reads the node a
//   frame r1 r2  text                 a dashed frame around the rows r1 to r2:
//                                     a chain of copies
//
// Every diagram is drawn with the same lanes, sizes and node styles.

const DAG = {
  padX: 12, padY: 6, gap: 30, rowGap: 30, frameGap: 18,
  laneWidth: { left: 116, mid: 128, right: 76 },
  nodeWidth: { data: 80, param: 116, op: 128, loss: 128 },
  nodeHeight: 50, lineHeight: 21, corner: 10,
  key: { data: 'data', param: 'parameters', op: 'operation', loss: 'loss' },
};
DAG.center = {
  left: DAG.padX + DAG.laneWidth.left / 2,
  mid: DAG.padX + DAG.laneWidth.left + DAG.gap + DAG.laneWidth.mid / 2,
  right: DAG.padX + DAG.laneWidth.left + 2 * DAG.gap + DAG.laneWidth.mid + DAG.laneWidth.right / 2,
};
DAG.width = DAG.center.right + DAG.laneWidth.right / 2 + DAG.padX;
let dagCount = 0;

function dagFigure(spec, page) {
  const bad = (msg) => fail(`${page.src}: diagram: ${msg}`);
  const nodes = {}, edges = [], frames = [];
  for (const line of decode(spec).split('\n').map((l) => l.trim()).filter(Boolean)) {
    let m;
    if ((m = /^(\w+)\s*->\s*(\w+)$/.exec(line))) {
      edges.push([m[1], m[2]]);
    } else if ((m = /^frame\s+(\d+)\s+(\d+)\s+(.+)$/.exec(line))) {
      frames.push({ from: +m[1], to: +m[2], text: m[3] });
    } else if ((m = /^(\w+)\s+(data|param|op|loss)\s+(left|mid|right)\s+(\d+)\s+(.+?)\s{2,}(.+)$/.exec(line))) {
      if (nodes[m[1]]) bad(`node "${m[1]}" is declared twice`);
      const lines = m[6].split(';;').map((t) => t.trim());
      nodes[m[1]] = {
        id: m[1], kind: m[2], lane: m[3], row: +m[4], caption: m[5], lines,
        x: DAG.center[m[3]], w: DAG.nodeWidth[m[2]],
        h: DAG.nodeHeight + DAG.lineHeight * (lines.length - 1),
      };
    } else bad(`cannot read the line "${line}"`);
  }
  const list = Object.values(nodes);
  const rows = Math.max(...list.map((n) => n.row)) + 1;

  // Rows from top to bottom, with more room where a frame starts or ends.
  const rowHeight = (r) => Math.max(0, ...list.filter((n) => n.row === r).map((n) => n.h));
  const rowY = [];
  let y = DAG.padY;
  for (let r = 0; r < rows; r++) {
    if (r > 0) {
      y += DAG.rowGap;
      if (frames.some((f) => f.from === r || f.to === r - 1)) y += DAG.frameGap;
    }
    rowY[r] = y + rowHeight(r) / 2;
    y += rowHeight(r);
  }
  const height = y + DAG.padY;
  for (const n of list) n.y = rowY[n.row];

  const side = (n, s) => ({
    top: [n.x, n.y - n.h / 2], bottom: [n.x, n.y + n.h / 2],
    left: [n.x - n.w / 2, n.y], right: [n.x + n.w / 2, n.y],
  }[s]);

  // An edge is a straight line where it can be, and goes around otherwise.
  function route(a, b) {
    if (a.row === b.row) return a.x < b.x ? [side(a, 'right'), side(b, 'left')] : [side(a, 'left'), side(b, 'right')];
    if (a.lane === b.lane) {
      const between = list.some((n) => n.lane === a.lane && n.row > Math.min(a.row, b.row) && n.row < Math.max(a.row, b.row));
      if (!between) return a.row < b.row ? [side(a, 'bottom'), side(b, 'top')] : [side(a, 'top'), side(b, 'bottom')];
      const around = DAG.center.right;
      return [side(a, 'right'), [around, a.y], [around, b.y], side(b, 'right')];
    }
    return [side(a, a.row < b.row ? 'bottom' : 'top'), [a.x, b.y], side(b, a.x < b.x ? 'left' : 'right')];
  }
  function path(points) {
    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [px, py] = points[i - 1], [qx, qy] = points[i];
      if (i === points.length - 1) { d += `L${qx} ${qy}`; break; }
      const [nx, ny] = points[i + 1];
      const back = Math.hypot(qx - px, qy - py), on = Math.hypot(nx - qx, ny - qy);
      const r = Math.min(DAG.corner, back / 2, on / 2);
      d += `L${qx - (qx - px) / back * r} ${qy - (qy - py) / back * r}`;
      d += `Q${qx} ${qy} ${qx + (nx - qx) / on * r} ${qy + (ny - qy) / on * r}`;
    }
    return d;
  }

  const arrow = `dag-arrow-${++dagCount}`;
  let svg = `<svg class="dag-edges" width="${DAG.width}" height="${height}" viewBox="0 0 ${DAG.width} ${height}" aria-hidden="true">` +
    `<defs><marker id="${arrow}" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto">` +
    `<path class="dag-head" d="M0 1L10 5L0 9z"/></marker></defs>`;
  let labels = '';
  for (const f of frames) {
    const inside = list.filter((n) => n.row >= f.from && n.row <= f.to && n.lane !== 'right');
    if (!inside.length) bad(`the frame ${f.from} ${f.to} is empty`);
    const top = Math.min(...inside.map((n) => n.y - n.h / 2)) - 17;
    const bottom = Math.max(...inside.map((n) => n.y + n.h / 2)) + 11;
    const left = DAG.padX - 9, right = DAG.center.mid + DAG.laneWidth.mid / 2 + 9;
    svg += `<rect class="dag-frame" x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="10"/>`;
    labels += `<div class="dag-frame-label" style="left:${left + 12}px;top:${top - 9}px">${f.text}</div>`;
  }
  for (const [from, to] of edges) {
    const a = nodes[from] ?? bad(`unknown node "${from}"`), b = nodes[to] ?? bad(`unknown node "${to}"`);
    svg += `<path class="dag-edge" d="${path(route(a, b))}" marker-end="url(#${arrow})"/>`;
  }
  svg += '</svg>';

  const boxes = list.map((n) =>
    `<div class="dag-node dag-${n.kind}" style="left:${n.x - n.w / 2}px;top:${n.y - n.h / 2}px;width:${n.w}px;height:${n.h}px">` +
    `<span class="dag-cap">${n.caption}</span>` +
    n.lines.map((t) => `<span class="dag-math">\\(${t}\\)</span>`).join('') + '</div>').join('\n');

  const key = Object.keys(DAG.key).filter((k) => list.some((n) => n.kind === k))
    .map((k) => `<li><span class="dag-sw dag-${k}"></span>${DAG.key[k]}</li>`);
  if (frames.length) key.push('<li><span class="dag-sw dag-rep"></span>chain of copies</li>');

  return `<figure class="dag">\n<div class="dag-scroll">\n` +
    `<div class="dag-canvas" role="group" aria-label="Diagram of the graph" style="width:${DAG.width}px;height:${height}px">\n` +
    `${svg}\n${boxes}\n${labels}</div>\n</div>\n` +
    `<figcaption><ul class="dag-key">${key.join('')}</ul></figcaption>\n</figure>`;
}

// --- pass 1: structure and numbering of every page ------------------------------

// A definition is one item of a list: <div class="def" id="..." data-title="...">.
// Definitions and statements are numbered together within their section.
const structure = new RegExp([
  '<section id="([^"]+)"( data-nonum)?>\\s*<h2>([\\s\\S]*?)</h2>',
  '<div class="stmt" data-kind="(\\w+)" id="([^"]+)" data-title="([^"]*)">',
  '<div class="def" id="([^"]+)" data-title="([^"]*)">',
  '<div class="eq( key)?" id="([^"]+)">',
].join('|'), 'g');

for (const page of pages) {
  page.labels = {};    // id -> how a reference to it reads
  page.sections = [];  // {id, num, title}
  let secNum = 0, stmtNum = 0, eqNum = 0;
  const source = read(page.src).replace(/<!--(?!NOTATION)[\s\S]*?-->/g, '');
  page.body = source.replace(structure, (all, secId, nonum, secTitle, kind, stmtId, stmtTitle, defId, defTitle, key, eqId) => {
    if (secId) {
      stmtNum = 0;
      const num = nonum ? '' : String(++secNum);
      page.sections.push({ id: secId, num, title: secTitle });
      page.labels[secId] = num ? `Section ${num}` : secTitle;
      const head = num ? `<span class="secnum">${num}</span>` : '';
      return `<section id="${secId}"><h2>${head}${secTitle}</h2>`;
    }
    if (stmtId) {
      const label = `${kind} ${page.eqPrefix}${secNum}.${++stmtNum}`;
      page.labels[stmtId] = label;
      return `<div class="stmt" id="${stmtId}"><p class="stmt-head">` +
        `<span class="stmt-label">${label}</span> <span class="stmt-title">${stmtTitle}</span></p>`;
    }
    if (defId) {
      const num = `${page.eqPrefix}${secNum}.${++stmtNum}`;
      page.labels[defId] = `Definition ${num}`;
      return `<div class="def" id="${defId}"><p class="def-head">` +
        `<span class="def-num">${num}</span> <span class="def-title">${defTitle}</span></p>`;
    }
    const num = `${page.eqPrefix}${++eqNum}`;
    page.labels[eqId] = `(${num})`;
    return `<div class="eq${key ?? ''}" id="${eqId}" data-num="${num}">`;
  });
  page.sections.push({ id: 'notation', num: '', title: 'Notation' });
  page.labels.notation = 'Notation';
  page.equations = eqNum;
}

// The meaning of a symbol as a page shows it: the examples page adds `ex`.
const meaning = (item, page) => item.text + (item.ex && page.key === 'examples' ? ' ' + item.ex : '');

// A section named in notation.mjs: "id" on the framework page, or "page#id".
function secLink(sec, from) {
  const [key, id] = sec.includes('#') ? sec.split('#') : ['index', sec];
  const page = pageOf(key);
  const section = page.sections.find((x) => x.id === id) ?? fail(`unknown section "${sec}"`);
  const label = section.num ? `§${section.num} ${section.title}` : section.title;
  return {
    href: (page === from ? '' : page.out) + `#${id}`,
    short: (page === from ? '' : `${page.nav} `) + (section.num ? `§${section.num}` : section.title),
    long: page === from ? label : `${page.nav}, ${label}`,
  };
}

// --- pass 2: text, notation table and glossary of every page ---------------------

const katexDir = path.join(here, 'node_modules/katex/dist');
const katexCss = fs.readFileSync(path.join(katexDir, 'katex.min.css'), 'utf8')
  .replace(/src:url\(fonts\/([\w-]+)\.woff2\) format\("woff2"\)[^;}]*/g, (_, font) => {
    const data = fs.readFileSync(path.join(katexDir, 'fonts', `${font}.woff2`)).toString('base64');
    return `src:url(data:font/woff2;base64,${data}) format("woff2")`;
  });

for (const page of pages) {
  used = new Set();
  let content = page.body;

  content = content.replace(/<a data-ref="([^"]+)"><\/a>/g, (_, ref) => {
    const [key, id] = ref.includes('#') ? ref.split('#') : [page.key, ref];
    const target = pageOf(key);
    const label = target.labels[id] ?? fail(`${page.src}: reference to unknown id "${ref}"`);
    const text = label + (target === page ? '' : ` ${target.cite}`);
    return `<a class="ref" href="${target === page ? '' : target.out}#${id}">${text}</a>`;
  });

  content = content.replace(/\[\[([a-z]+)(?:\|([^\]]+))?\]\]/g, (_, key, shown) => {
    if (!terms[key]) fail(`${page.src}: unknown term "[[${key}]]"`);
    termsUsed.add(key);
    return `<span class="term" data-term="${key}">${shown ?? key}</span>`;
  });

  content = content.replace(/<figure class="dag">([\s\S]*?)<\/figure>/g, (_, spec) => dagFigure(spec, page));

  content = renderMath(content);

  // Notation table: the symbols that this page uses.
  let table = '<section id="notation"><h2>Notation</h2>\n' +
    '<p>Every symbol has one meaning. These are the symbols used on this page. The same entries appear when you hover over a symbol in the text.</p>\n' +
    '<h3>Decorations</h3>\n<table class="notation conventions"><tbody>\n';
  for (const [mark, meaning, only] of conventions) {
    if (only && !only.includes(page.key)) continue;
    table += `<tr><td>${renderMath(mark, false)}</td><td>${renderMath(meaning, false)}</td></tr>\n`;
  }
  table += '</tbody></table>\n';
  for (const group of groups) {
    const items = group.items.filter((item) => used.has(item.id));
    if (!items.length) continue;
    table += `<h3>${group.title}</h3>\n<table class="notation"><tbody>\n`;
    for (const item of items) {
      const link = secLink(item.sec, page);
      table += `<tr><td>${tex(item.show, false, false)}</td>` +
        `<td><strong>${item.name}.</strong> ${renderMath(meaning(item, page), false)}</td>` +
        `<td class="n-sec"><a href="${link.href}">${link.short}</a></td></tr>\n`;
    }
    table += '</tbody></table>\n';
  }
  table += '</section>\n';
  content = content.replace('<!--NOTATION-->', table);

  // Glossary for the hover cards.
  const glossary = { symbols: {}, terms: {}, modifiers: {} };
  for (const item of Object.values(symbols)) {
    const link = secLink(item.sec, page);
    glossary.symbols[item.id] = {
      s: tex(item.show, false, false), n: item.name, h: renderMath(meaning(item, page), false),
      href: link.href, sec: link.long,
    };
  }
  for (const [key, term] of Object.entries(terms)) {
    const link = secLink(term.sec, page);
    glossary.terms[key] = { n: term.name, h: renderMath(term.text, false), href: link.href, sec: link.long };
  }
  for (const [key, text] of Object.entries(modifiers)) glossary.modifiers[key] = renderMath(text, false);

  const pageNav = pages.map((p) =>
    `<li><a href="${p.out}"${p === page ? ' class="current" aria-current="page"' : ''}>${p.nav}</a></li>`).join('\n');
  const toc = page.sections.map((s) =>
    `<li><a href="#${s.id}">${s.num ? `<span class="toc-num">${s.num}</span>` : ''}${s.title}</a></li>`).join('\n');

  page.html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title}</title>
<!-- Generated by site/build.mjs from site/${page.src} and site/notation.mjs. Do not edit. -->
<style>${katexCss}</style>
<style>${read('style.css')}</style>
<style id="hl-style"></style>
</head>
<body>
<div class="layout">
<nav class="toc" aria-label="Contents">
<p class="toc-title">Pages</p>
<ol class="pages">
${pageNav}
</ol>
<p class="toc-title">On this page</p>
<ol>
${toc}
</ol>
</nav>
<main>
<header class="page-head">
<h1>${page.title}</h1>
<p class="lede">${page.lede}</p>
<p class="hint"><span class="hint-mark" aria-hidden="true">?</span> Every symbol on this page has one meaning. Hover over a symbol, or tap it, to see it.</p>
</header>
${content}
</main>
</div>
<div id="tip" role="tooltip" hidden></div>
<script type="application/json" id="glossary">${JSON.stringify(glossary).replace(/</g, '\\u003c')}</script>
<script>${read('script.js')}</script>
</body>
</html>
`;
  page.used = used;
}

// --- checks --------------------------------------------------------------------

for (const id of Object.keys(symbols)) {
  if (!usedAnywhere.has(id)) problems.push(`symbol "${id}" is declared in notation.mjs but never used in the text`);
}
for (const key of Object.keys(terms)) {
  if (!termsUsed.has(key)) problems.push(`term "${key}" is declared in notation.mjs but never used in the text`);
}
if (problems.length) fail('\n  ' + [...new Set(problems)].join('\n  '));

for (const page of pages) {
  const out = path.resolve(here, '..', page.out);
  fs.writeFileSync(out, page.html);
  console.log(`wrote ${path.relative(process.cwd(), out)}: ${page.used.size} symbols used, ` +
    `${page.equations} numbered equations, ${(page.html.length / 1024).toFixed(0)} kB`);
}
console.log(`${Object.keys(symbols).length} symbols and ${Object.keys(terms).length} terms in notation.mjs`);
