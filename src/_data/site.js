// Navigation, routes and interface strings (DE / PT)
const tabs = [
  { key: 'text',          de: { label: 'Text',          slug: 'text' },          pt: { label: 'Texto',   slug: 'texto' } },
  { key: 'film',          de: { label: 'Film',          slug: 'film' },          pt: { label: 'Filme',   slug: 'filme' } },
  { key: 'sound',         de: { label: 'Sound',         slug: 'sound' },         pt: { label: 'Som',     slug: 'som' } },
  { key: 'verschiedenes', de: { label: 'Sonstiges', slug: 'sonstiges' }, pt: { label: 'Diversos', slug: 'diversos' } },
];
const subs = {
  weitere:        { tab: 'text', de: { label: 'Weitere Veröffentlichungen', slug: 'weitere-veroeffentlichungen' }, pt: { label: 'Outras publicações', slug: 'outras-publicacoes' } },
  uebersetzungen: { tab: 'text', de: { label: 'Übersetzungen',              slug: 'uebersetzungen' },              pt: { label: 'Traduções',          slug: 'traducoes' } },
};
const pages = {
  about:   { de: { label: 'Über',      slug: 'ueber' },      pt: { label: 'Sobre',     slug: 'sobre' } },
  contact: { de: { label: 'Kontakt',   slug: 'kontakt' },    pt: { label: 'Contacto',  slug: 'contacto' } },
  imprint: { de: { label: 'Impressum', slug: 'impressum' },  pt: { label: 'Impressum', slug: 'impressum' } },
  privacy: { de: { label: 'Datenschutz', slug: 'datenschutz' }, pt: { label: 'Privacidade', slug: 'privacidade' } },
};
const ui = {
  de: { back: 'Zurück', lit: 'Literarische Veröffentlichungen', photo: 'Foto', videoLoad: 'Video laden', videoNote: 'Beim Laden werden Daten von {host} übertragen.',
        translation: 'Übersetzung', by: 'von', original: 'Originaltitel', close: 'Schließen', prev: 'Zurück', next: 'Weiter', skip: 'Zum Inhalt', lang: 'Sprache', notFound: 'Seite nicht gefunden.', home: 'Zur Startseite', mail: 'E-Mail' },
  pt: { back: 'Voltar', lit: 'Publicações literárias', photo: 'Foto', videoLoad: 'Carregar vídeo', videoNote: 'Ao carregar, são transmitidos dados de {host}.',
        translation: 'Tradução', by: 'de', original: 'Título original', close: 'Fechar', prev: 'Anterior', next: 'Seguinte', skip: 'Saltar para o conteúdo', lang: 'Idioma', notFound: 'Página não encontrada.', home: 'Ir para a página inicial', mail: 'E-mail' },
};
const linkLabels = {
  info:    { de: 'Info',            pt: 'Info' },
  trailer: { de: 'Trailer',         pt: 'Trailer' },
  stream:  { de: 'Stream',          pt: 'Ver online' },
  web:     { de: 'Webseite',        pt: 'Website' },
  listen:  { de: 'Hören',           pt: 'Ouvir' },
  live:    { de: 'Live-Mitschnitt', pt: 'Gravação ao vivo' },
  archive: { de: 'Web-Archiv',      pt: 'Arquivo web' },
  game: { de: 'Wasserballsimulator', pt: 'Wasserballsimulator' },
  publisher: { de: 'Verlag',        pt: 'Editora' },
  blog:    { de: 'Verlagsblog',     pt: 'Blogue da editora' },
};
const tabByKey = Object.fromEntries(tabs.map(t => [t.key, t]));
module.exports = { tabByKey, name: 'Mário Gomes', url: 'https://mariogomes.net', tabs, subs, pages, ui, linkLabels };
