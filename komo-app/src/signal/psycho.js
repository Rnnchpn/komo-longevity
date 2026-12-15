// Procédures psychophysiques : escaliers adaptatifs, audiométrie tonale, acuité, chiffres dans le bruit.
import { mean } from './dsp.js';

export const ALGO_VERSION = 'psycho-0.1.0';

/**
 * Escalier adaptatif « n-bas / 1-haut » (Levitt, 1971). 2-bas/1-haut converge vers 70,7 % de réussite.
 * Le seuil est la moyenne des derniers renversements.
 */
export class Staircase {
  constructor({ start, step, minStep = step, down = 2, up = 1, min = -Infinity, max = Infinity, reversals = 8, useLast = 6, log = false }) {
    Object.assign(this, { value: start, step, minStep, down, up, min, max, maxRev: reversals, useLast, log });
    this.rev = []; this.trials = []; this.streak = 0; this.dir = 0;
  }
  get done() { return this.rev.length >= this.maxRev || this.trials.length >= 80; }
  respond(correct) {
    this.trials.push({ value: this.value, correct });
    let move = 0;
    if (correct) { this.streak = Math.max(0, this.streak) + 1; if (this.streak >= this.down) { move = -1; this.streak = 0; } }
    else { this.streak = Math.min(0, this.streak) - 1; if (-this.streak >= this.up) { move = 1; this.streak = 0; } }
    if (move) {
      if (this.dir && move !== this.dir) { this.rev.push(this.value); if (this.rev.length === 2 || this.rev.length === 4) this.step = Math.max(this.minStep, this.step / 2); }
      this.dir = move;
      this.value = this.log ? this.value * (move > 0 ? this.step : 1 / this.step) : this.value + move * this.step;
      this.value = Math.min(this.max, Math.max(this.min, this.value));
    }
    return this.value;
  }
  get threshold() {
    const r = this.rev.slice(-this.useLast);
    if (!r.length) return NaN;
    return this.log ? Math.exp(mean(r.map(Math.log))) : mean(r);
  }
}

/**
 * Audiométrie tonale par la méthode ascendante (Hughson-Westlake modifiée, cf. ISO 8253-1) :
 * entendu → −10 dB, non entendu → +5 dB ; seuil = niveau le plus bas entendu 2 fois en montée.
 * Les niveaux sont en dB relatifs au maximum numérique de l'appareil (dBFS), pas en dB HL.
 */
export class ToneThreshold {
  constructor({ start = -40, min = -95, max = -5 } = {}) {
    Object.assign(this, { level: start, min, max });
    this.ascending = false; this.hits = {}; this.history = []; this.result = undefined; this.presentations = 0;
  }
  get done() { return this.result !== undefined || this.presentations >= 24; }
  respond(heard) {
    this.presentations++;
    this.history.push({ level: this.level, heard });
    if (heard) {
      if (this.ascending) {
        this.hits[this.level] = (this.hits[this.level] || 0) + 1;
        if (this.hits[this.level] >= 2) { this.result = this.level; return this.level; }
      }
      this.ascending = false;
      this.level = Math.max(this.min, this.level - 10);
      if (this.level === this.min && heard && this.history.filter(h => h.level === this.min && h.heard).length >= 2) this.result = this.min;
    } else {
      if (this.level >= this.max) { this.result = Infinity; return this.level; }
      this.ascending = true;
      this.level = Math.min(this.max, this.level + 5);
    }
    return this.level;
  }
  get threshold() {
    if (this.result !== undefined) return this.result;
    const asc = Object.entries(this.hits).map(([l]) => Number(l));
    return asc.length ? Math.min(...asc) : NaN;
  }
}

/** Taille physique (mm) d'un optotype de 5 minutes d'arc × 10^logMAR à la distance d (mm). */
export const optotypeMm = (logMAR, distanceMm) => distanceMm * Math.tan(((5 / 60) * 10 ** logMAR * Math.PI) / 180);

/**
 * Acuité lettre par lettre : lignes de 5 optotypes de logMAR start à 0,1 près, 0,02 logMAR par lettre lue.
 * Arrêt quand 3 erreurs ou plus sur une ligne. Renvoie l'état et le score.
 */
export class AcuityChart {
  constructor({ start = 1.0, end = -0.3, perLine = 5 } = {}) {
    Object.assign(this, { start, end, perLine });
    this.line = start; this.inLine = 0; this.errors = 0; this.correct = 0; this.finished = false;
  }
  get done() { return this.finished; }
  respond(ok) {
    this.inLine++;
    if (ok) this.correct++; else this.errors++;
    if (this.errors >= 3) { this.finished = true; return; }
    if (this.inLine >= this.perLine) {
      this.line = Math.round((this.line - 0.1) * 10) / 10;
      this.inLine = 0; this.errors = 0;
      if (this.line < this.end - 1e-9) this.finished = true;
    }
  }
  /** logMAR = start + 0,1 − 0,02 × lettres correctes (cotation ETDRS par lettre). */
  get logMAR() { return Math.round((this.start + 0.1 - 0.02 * this.correct) * 100) / 100; }
}

/** Sensibilité au contraste par paliers de 0,15 log : un palier est réussi avec au moins 2 bonnes réponses sur 3. */
export class ContrastSteps {
  constructor({ step = 0.15, max = 2.25 } = {}) {
    Object.assign(this, { step, max });
    this.logCS = 0; this.inStep = 0; this.ok = 0; this.passed = NaN; this.finished = false;
  }
  get done() { return this.finished; }
  get contrast() { return 10 ** -this.logCS; }
  respond(correct) {
    this.inStep++; if (correct) this.ok++;
    if (this.inStep === 3 || this.ok === 2 || this.inStep - this.ok === 2) {
      if (this.ok >= 2) {
        this.passed = this.logCS;
        this.logCS = Math.round((this.logCS + this.step) * 100) / 100;
        if (this.logCS > this.max + 1e-9) this.finished = true;
      } else this.finished = true;
      this.inStep = 0; this.ok = 0;
    }
  }
}

/**
 * Chiffres dans le bruit (principe de Smits et al., 2004) : triplets, 1-haut/1-bas par pas de 2 dB,
 * seuil = moyenne des RSB des présentations 5 à 24 et du 25e RSB qui aurait suivi.
 */
export class DigitsInNoise {
  constructor({ start = 0, step = 2, trials = 24 } = {}) {
    Object.assign(this, { snr: start, step, total: trials });
    this.trials = [];
  }
  get done() { return this.trials.length >= this.total; }
  respond(correct) {
    this.trials.push({ snr: this.snr, correct });
    this.snr += correct ? -this.step : this.step;
    return this.snr;
  }
  get srt() {
    if (this.trials.length < this.total) return NaN;
    return mean([...this.trials.slice(4).map(t => t.snr), this.snr]);
  }
}

/** Tirage d'un triplet de chiffres sans répétition consécutive. */
export function triplet(rand = Math.random) {
  const out = [];
  while (out.length < 3) {
    const d = Math.floor(rand() * 10);
    if (d !== out[out.length - 1]) out.push(d);
  }
  return out;
}
