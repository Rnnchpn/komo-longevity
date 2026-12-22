// Pages de texte (mentions légales, confidentialité, CGV, professionnels…) remises dans la présentation du site (22/12/2026).
// Le contenu vient des pages déjà construites et n'est jamais réécrit : seules les balises et la mise en page changent.
// `memeTexte` compare les deux versions mot à mot ; le build s'arrête si un seul mot diffère.

const GARDE = new Set(['section', 'article', 'div', 'h1', 'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'b', 'em', 'br', 'span', 'nav', 'aside']);
const CLASSES = [[/(^|\s)(legal-meta|hero-meta)/, 'k-text__meta'], [/(^|\s)(legal-page-nav)/, 'k-text__nav'], [/(^|\s)(eyebrow|kt-ey|kt-kicker)/, 'k-text__kick'], [/(^|\s)(term-no|step-no)/, 'k-text__n'], [/(^|\s)(trajectory|kt-pagegrid)/, 'k-text__grid'], [/(^|\s)kt-mini-flow/, 'k-text__flow'], [/(^|\s)notice/, 'k-text__notice'], [/(^|\s)kt-btns/, 'k-hero__cta'], [/kt-btn--dark/, 'k-btn k-btn--light'], [/kt-btn--light/, 'k-link'], [/(^|\s)(legal-hero|hero|kt-pagehero)(\s|$)/, 'k-text__hero'], [/(^|\s)term(\s|$)/, 'k-text__term']];
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1];

export const motsDe = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00A0/g, ' ').replace(/\s+/g, ' ').trim();

/** Le contenu de <main>, sans styles ni classes d'origine. */
export function lire(html) {
  const main = (html.match(/<main\b[^>]*>([\s\S]*)<\/main>/) || [])[1];
  if (!main) return null;
  const corps = main.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<footer\b/g, '<div').replace(/<\/footer>/g, '</div>')
    .replace(/<(\/?)([a-z0-9]+)\b([^>]*)>/g, (tout, fin, nom, reste) => {
      if (!GARDE.has(nom)) return ' ';
      if (fin) return `</${nom}>`;
      const c = attr(` ${reste}`, 'class') || '', cl = (CLASSES.find(([re]) => re.test(c)) || [])[1], id = attr(` ${reste}`, 'id'), href = attr(` ${reste}`, 'href');
      return `<${nom}${cl ? ` class="${cl}"` : ''}${id && nom !== 'main' ? ` id="${id}"` : ''}${href ? ` href="${href}"` : ''}${/aria-current/.test(reste) ? ' aria-current="page"' : ''}>`;
    })
    // Une suite de liens sans autre texte devient une ligne de liens espacés.
    .replace(/<div>((?:\s*<a [^>]*>[^<]*<\/a>){2,}\s*)<\/div>/g, '<div class="k-text__meta">$1</div>');
  const pris = (re) => (html.match(re) || [])[1] || '';
  const brut = (s) => s.replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/&nbsp;/g, '\u00A0');
  return { corps, source: main, titre: brut(pris(/<title>([\s\S]*?)<\/title>/)), desc: brut(pris(/<meta name="description" content="([^"]*)"/)), canonique: pris(/rel="canonical" href="https:\/\/komolongevity\.com([^"]*)"/), robots: pris(/<meta name="robots" content="([^"]*)"/), langue: pris(/<html lang="(\w\w)/) };
}
export const memeTexte = (a, b) => motsDe(a) === motsDe(b);
