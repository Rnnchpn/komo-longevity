// Questionnaires : une question par écran, retour possible, réponses déclaratives (jamais présentées comme des mesures).
import { h } from '../ui/dom.js';
import { screen, aborted } from '../ui/kit.js';

/**
 * Types de questions :
 *  scale  { options:[{v,label}] }        choix unique, avance automatique
 *  yesno                                  oui / non
 *  vas    { min:0, max:100, left, right } curseur
 *  number { min, max, step, unit }        nombre
 *  time                                   heure (HH:MM)
 *  multi  { options:[{v,label}] }        plusieurs choix
 *  info                                   texte seul
 * when(answers) : condition d'affichage.
 */
export async function run(def, ctx) {
  const items = typeof def.items === 'function' ? def.items(ctx) : def.items;
  const answers = { ...(ctx.prefill ?? {}) };
  let i = 0;
  const visible = k => !items[k].when || items[k].when(answers, ctx);
  while (i < items.length) {
    if (!visible(i)) { i++; continue; }
    const res = await ask(ctx, items[i], answers[items[i].id], i, items, def);
    if (res === BACK) { do { i--; } while (i > 0 && !visible(i)); i = Math.max(0, i); continue; }
    if (items[i].type !== 'info') answers[items[i].id] = res;
    i++;
  }
  const values = def.score ? def.score(answers, ctx) : {};
  return { values, answers, flags: [], quality: 1 };
}

const BACK = Symbol('retour');

function ask(ctx, q, current, index, items, def) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const shown = items.filter(it => it.type !== 'info');
    const pos = shown.indexOf(q) + 1;
    const head = [
      h('p.qcount', q.type === 'info' ? '' : `Question ${pos} sur ${shown.length}`),
      q.preamble ? h('p.hint', q.preamble) : null,
      h('h2.q', q.text),
      q.help ? h('p.hint', q.help) : null
    ];
    const back = index > 0 ? h('button.btn.ghost', { type: 'button', onclick: () => resolve(BACK) }, 'Retour') : null;
    let body, next;
    const opts = q.options ?? def.options;
    switch (q.type) {
      case 'info':
        body = null;
        next = h('button.btn.primary', { type: 'button', onclick: () => resolve(null) }, 'Continuer');
        break;
      case 'yesno':
      case 'scale': {
        const list = q.type === 'yesno' ? [{ v: 1, label: 'Oui' }, { v: 0, label: 'Non' }] : opts;
        body = h('div.choices', list.map(o => h(`button.choice${current === o.v ? '.on' : ''}`, { type: 'button', onclick: () => resolve(o.v) }, o.label)));
        break;
      }
      case 'multi': {
        const set = new Set(current ?? []);
        body = h('div.choices', opts.map(o => {
          const b = h(`button.choice.check${set.has(o.v) ? '.on' : ''}`, { type: 'button', 'aria-pressed': String(set.has(o.v)), onclick: () => { set.has(o.v) ? set.delete(o.v) : set.add(o.v); b.classList.toggle('on'); b.setAttribute('aria-pressed', String(set.has(o.v))); } }, o.label);
          return b;
        }));
        next = h('button.btn.primary', { type: 'button', onclick: () => resolve([...set]) }, 'Suivant');
        break;
      }
      case 'vas': {
        const input = h('input.vas', { type: 'range', min: q.min ?? 0, max: q.max ?? 100, step: 1, value: current ?? Math.round(((q.min ?? 0) + (q.max ?? 100)) / 2), id: `q-${q.id}` });
        const out = h('output', input.value);
        input.addEventListener('input', () => { out.textContent = input.value; touched = true; });
        let touched = current !== undefined;
        body = h('div.vasbox', input, h('div.vaslabels', h('span', q.left ?? ''), out, h('span', q.right ?? '')));
        next = h('button.btn.primary', { type: 'button', onclick: () => resolve(Number(input.value)) }, 'Suivant');
        break;
      }
      case 'number': {
        const input = h('input.num', { type: 'number', inputMode: 'decimal', min: q.min, max: q.max, step: q.step ?? 'any', value: current ?? '', id: `q-${q.id}` });
        const err = h('p.err');
        body = h('div.numbox', input, q.unit ? h('span.unit', q.unit) : null, err);
        next = h('button.btn.primary', { type: 'button', onclick: () => {
          const v = Number(String(input.value).replace(',', '.'));
          if (input.value === '' && q.optional) return resolve(null);
          if (!Number.isFinite(v) || (q.min !== undefined && v < q.min) || (q.max !== undefined && v > q.max)) { err.textContent = `Valeur attendue entre ${q.min} et ${q.max}${q.unit ? ' ' + q.unit : ''}.`; return; }
          resolve(v);
        } }, 'Suivant');
        setTimeout(() => input.focus(), 50);
        break;
      }
      case 'time': {
        const input = h('input.num', { type: 'time', value: current ?? q.default ?? '', id: `q-${q.id}` });
        const err = h('p.err');
        body = h('div.numbox', input, err);
        next = h('button.btn.primary', { type: 'button', onclick: () => (input.value ? resolve(input.value) : (err.textContent = 'Indiquez une heure.')) }, 'Suivant');
        break;
      }
      default: throw new Error(`Type de question inconnu : ${q.type}`);
    }
    screen(ctx, head, body, h('div.actions', back, next, q.optional && q.type !== 'number' ? h('button.btn.ghost', { type: 'button', onclick: () => resolve(null) }, 'Passer') : null));
  });
}

/* Échelles de réponse réutilisables. */
export const scale = (labels, start = 0) => labels.map((label, i) => ({ v: start + i, label }));
export const minutesOf = hhmm => { const [a, b] = String(hhmm).split(':').map(Number); return a * 60 + b; };
