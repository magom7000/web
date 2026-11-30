const fs = require('fs');
const path = require('path');
const Image = require('@11ty/eleventy-img');
const MarkdownIt = require('markdown-it');
const site = require('./src/_data/site.js');

const md = new MarkdownIt({ html: false, linkify: true, typographer: false });
// bare URLs in the text are shown as a short "Link" (the arrow is added by CSS)
md.core.ruler.after('linkify', 'short_urls', state => {
  for (const blk of state.tokens) {
    if (blk.type !== 'inline' || !blk.children) continue;
    let href = null;
    for (const t of blk.children) {
      if (t.type === 'link_open') href = t.attrGet('href');
      else if (t.type === 'link_close') href = null;
      else if (href && t.type === 'text' && t.content.replace(/^https?:\/\//, '') === href.replace(/^https?:\/\//, '')) t.content = 'Link';
    }
  }
});
const defaultLink = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
  const href = tokens[idx].attrGet('href') || '';
  if (/^https?:/.test(href)) { tokens[idx].attrSet('target', '_blank'); tokens[idx].attrSet('rel', 'noopener noreferrer'); }
  return defaultLink(tokens, idx, opts, env, self);
};

const NB = ' ';
// light typographic rules: no line break inside "Nr. 6", "S. 12", "u. a." …
function typo(s) {
  if (!s) return s;
  return String(s)
    .replace(/\b(Nr|Bd|S|vol|pp|n\.º|Hg|org)\. (\d)/g, `$1.${NB}$2`)
    .replace(/\bu\. a\./g, `u.${NB}a.`)
    .replace(/\bet al\./g, `et${NB}al.`)
    .replace(/(\d) (cm|mm|m|km|min)\b/g, `$1${NB}$2`);
}

// copy "x_pt" over "x" when language is Portuguese and a translation exists
function localize(data, lang) {
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (k.endsWith('_pt')) continue;
    out[k] = v;
  }
  if (lang === 'pt') {
    for (const [k, v] of Object.entries(data)) {
      if (k.endsWith('_pt') && v !== '' && v != null && !(Array.isArray(v) && !v.length)) out[k.slice(0, -3)] = v;
    }
    if (Array.isArray(data.quotes)) out.quotes = data.quotes.map(q => ({ ...q, text: q.text_pt || q.text }));
    if (Array.isArray(data.images)) out.images = data.images.map(i => ({ ...i, caption: i.caption_pt || i.caption }));
  }
  return out;
}

const readOrder = name => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'src/_data/order', name + '.json'), 'utf8')).items || []; } catch (e) { return []; }
};
const yearKey = y => parseInt(String(y || '0').slice(-4), 10) || 0;

function entriesFor(api, tag) {
  const list = api.getFilteredByTag(tag).map(i => ({ slug: i.fileSlug, ...i.data }));
  const order = readOrder(tag);
  const idx = s => { const n = order.indexOf(s); return n === -1 ? -1 : n; };
  return list.sort((a, b) => idx(a.slug) - idx(b.slug) || yearKey(b.year) - yearKey(a.year) || String(a.title).localeCompare(String(b.title)));
}

const prefix = lang => (lang === 'pt' ? '/pt' : '');
const u = (lang, ...parts) => prefix(lang) + '/' + parts.filter(Boolean).join('/') + (parts.filter(Boolean).length ? '/' : '');
const LANGS = ['de', 'pt'];

module.exports = function (eleventyConfig) {
  eleventyConfig.setServerOptions({ watch: ['src/css/**', 'src/js/**'] });
  eleventyConfig.addPassthroughCopy({ 'src/css': 'css', 'src/js': 'js' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/@fontsource/hanken-grotesk/files/hanken-grotesk-latin-{300,400,500,600}-normal.woff2': 'fonts' });
  eleventyConfig.addPassthroughCopy({ 'node_modules/decap-cms/dist/*decap-cms.js': 'admin/decap' });
  eleventyConfig.addPassthroughCopy({ 'src/admin': 'admin' });
  eleventyConfig.addPassthroughCopy({ 'src/static': '/' }, { dot: true });
  eleventyConfig.addPassthroughCopy({ 'src/images/uploads': 'images/uploads' });
  eleventyConfig.ignores.add('src/images/**');

  eleventyConfig.addFilter('md', s => (s ? md.render(String(s)) : ''));
  eleventyConfig.addFilter('mdInline', s => (s ? md.renderInline(String(s)) : ''));
  eleventyConfig.addFilter('typo', typo);
  eleventyConfig.addFilter('hostOf', url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } });
  eleventyConfig.addFilter('embedUrl', url => {
    if (!url) return '';
    let m = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-f]+))?/);
    if (m) return `https://player.vimeo.com/video/${m[1]}?dnt=1${m[2] ? '&h=' + m[2] : ''}`;
    m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/);
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
    return '';
  });

  // ---- images (resized variants, no cropping) ----
  const srcPath = p => path.join(__dirname, 'src', p.startsWith('/') ? p.slice(1) : p);
  async function meta(src, widths) {
    return Image(srcPath(src), {
      widths, formats: ['webp', 'jpeg'], outputDir: './_site/img/', urlPath: '/img/',
      sharpWebpOptions: { quality: 86 }, sharpJpegOptions: { quality: 90, mozjpeg: true },
      cacheOptions: { duration: '*' },
    });
  }
  const pic = (m, alt, sizes, eager, cls) => {
    const jpg = m.jpeg; const last = jpg[jpg.length - 1];
    const srcset = f => m[f].map(i => `${i.url} ${i.width}w`).join(', ');
    return `<picture><source type="image/webp" srcset="${srcset('webp')}" sizes="${sizes}"><img${cls ? ` class="${cls}"` : ''} src="${jpg[Math.min(1, jpg.length - 1)].url}" srcset="${srcset('jpeg')}" sizes="${sizes}" width="${last.width}" height="${last.height}" alt="${String(alt).replace(/"/g, '&quot;')}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  };
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  eleventyConfig.addAsyncShortcode('cover', async (src, alt, fit) => {
    const m = await meta(src, [600, 1000, 1400]);
    const l = m.jpeg[m.jpeg.length - 1];
    return pic(m, alt, '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw', false, fit === 'pad' ? 'cover portrait pad' : (l.height > l.width || fit === 'contain') ? 'cover portrait' : 'cover');
  });
  eleventyConfig.addAsyncShortcode('hero', async (src, alt) => {
    const m = await meta(src, [750, 1500]);
    return pic(m, alt, '100vw', true, 'hero');
  });
  eleventyConfig.addAsyncShortcode('figure', async (src, caption, credit, photoWord, eager) => {
    const m = await meta(src, [800, 1600, 2400]);
    const j = m.jpeg; const last = j[j.length - 1];
    const ar = (last.width / last.height).toFixed(4);
    const cap = [caption ? esc(caption) : '', credit ? `${esc(photoWord)}: ${esc(credit)}` : ''].filter(Boolean).join(' ');
    const big = (m.webp[m.webp.length - 1] || last).url;
    return `<figure><a href="${big}" data-lightbox data-caption="${esc(cap)}">${pic(m, caption || '', '(max-width: 700px) 100vw, 600px', eager, '')}</a>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  });

  // ---- one flat list of all pages in both languages ----
  eleventyConfig.addCollection('sitePages', api => {
    const out = [];
    const T = {};
    for (const t of site.tabs) T[t.key] = entriesFor(api, t.key);
    const weitere = entriesFor(api, 'weitere');
    const uebers = entriesFor(api, 'uebersetzungen');
    const listOf = key => T[key];

    for (const lang of LANGS) {
      const other = lang === 'de' ? 'pt' : 'de';
      const add = (o) => out.push({ lang, other, ...o });

      add({ type: 'home', url: u(lang), alt: u(other) });
      for (const t of site.tabs) {
        add({ type: 'list', tab: t.key, url: u(lang, t[lang].slug), alt: u(other, t[other].slug), title: t[lang].label,
              items: listOf(t.key).map(e => ({ slug: e.slug, ...localize(e, lang), url: u(lang, t[lang].slug, e.slug) })) });
        for (const e of listOf(t.key)) {
          add({ type: 'detail', tab: t.key, url: u(lang, t[lang].slug, e.slug), alt: u(other, t[other].slug, e.slug), entry: { slug: e.slug, ...localize(e, lang) }, title: localize(e, lang).title });
        }
      }
      for (const [key, s] of Object.entries(site.subs)) {
        const src = key === 'weitere' ? weitere : uebers;
        const t = site.tabs.find(x => x.key === s.tab);
        const items = src.map(e => ({ slug: e.slug, ...localize(e, lang), url: (e.images && e.images.length) ? u(lang, t[lang].slug, s[lang].slug, e.slug) : null }));
        add({ type: 'sub', sub: key, tab: s.tab, url: u(lang, t[lang].slug, s[lang].slug), alt: u(other, t[other].slug, s[other].slug), title: s[lang].label, items });
        if (key === 'uebersetzungen') for (const e of src.filter(e => e.images && e.images.length)) {
          add({ type: 'detail', sub: key, tab: s.tab, url: u(lang, t[lang].slug, s[lang].slug, e.slug), alt: u(other, t[other].slug, s[other].slug, e.slug), entry: { slug: e.slug, ...localize(e, lang) }, title: localize(e, lang).title });
        }
      }
      for (const [key, p] of Object.entries(site.pages)) {
        add({ type: 'page', page: key, url: u(lang, p[lang].slug), alt: u(other, p[other].slug), title: p[lang].label });
      }
    }
    out.push({ type: 'notfound', lang: 'de', other: 'pt', url: '404.html', alt: '/pt/', title: '404', file: '404.html' });
    return out;
  });

  eleventyConfig.addFilter('localize', localize);

  return {
    dir: { input: 'src', output: '_site', includes: '_includes', data: '_data' },
    markdownTemplateEngine: false,
    htmlTemplateEngine: 'njk',
    templateFormats: ['njk', 'md'],
  };
};
