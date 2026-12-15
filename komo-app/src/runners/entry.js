// Saisie d'une mesure faite avec un appareil externe ou par un professionnel (niveau E) ou d'une mensuration au mètre ruban.
import { h } from '../ui/dom.js';
import { screen, aborted } from '../ui/kit.js';

export async function run(def, ctx) {
  return new Promise((resolve, reject) => {
    aborted(ctx.signal).catch(reject);
    const inputs = {};
    const err = h('p.err');
    const fields = def.fields.map(f => {
      if (f.type === 'select') {
        inputs[f.key] = h('select.num', { id: `f-${f.key}` }, f.options.map(o => h('option', { value: o.v }, o.label)));
      } else {
        inputs[f.key] = h('input.num', { type: f.type ?? 'number', inputMode: 'decimal', step: f.step ?? 'any', min: f.min, max: f.max, id: `f-${f.key}`, value: ctx.prefill?.[f.key] ?? f.default ?? '' });
      }
      return h('label.field', h('span', f.label, f.optional ? h('em', ' (facultatif)') : null), h('div.numbox', inputs[f.key], f.unit ? h('span.unit', f.unit) : null), f.help ? h('small', f.help) : null);
    });
    const save = h('button.btn.primary', { type: 'button', onclick: () => {
      const values = {};
      for (const f of def.fields) {
        const raw = inputs[f.key].value;
        if (f.type === 'select' || f.type === 'text' || f.type === 'date') { values[f.key] = raw; continue; }
        if (raw === '') { if (f.optional) continue; err.textContent = `Indiquez : ${f.label}.`; return; }
        const v = Number(String(raw).replace(',', '.'));
        if (!Number.isFinite(v) || (f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max)) {
          err.textContent = `${f.label} : valeur attendue entre ${f.min} et ${f.max} ${f.unit ?? ''}.`; return;
        }
        values[f.key] = v;
      }
      const computed = def.compute ? def.compute(values, ctx) : {};
      const conditions = Object.fromEntries(def.fields.filter(f => f.condition).map(f => [f.key, values[f.key]]));
      resolve({ values: { ...values, ...computed }, conditions, flags: [], quality: 1 });
    } }, 'Enregistrer');
    screen(ctx,
      h('h2', def.entryTitle ?? def.title),
      def.guide ? h('ol.steps', def.guide.map(g => h('li', g))) : null,
      h('form.entry', { onsubmit: e => { e.preventDefault(); save.click(); } }, fields),
      err,
      h('div.actions', save)
    );
  });
}
