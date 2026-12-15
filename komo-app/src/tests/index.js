// Enregistre tous les tests des 15 domaines dans le catalogue.
import { register } from '../core/catalog.js';
import motion from './motion.js';
import cardio from './cardio.js';
import metabolic from './metabolic.js';
import cognitive from './cognitive.js';
import neuromotor from './neuromotor.js';
import respiratory from './respiratory.js';
import sleep from './sleep.js';
import skin from './skin.js';
import vision from './vision.js';
import hearing from './hearing.js';
import dental from './dental.js';
import balance from './balance.js';
import nutrition from './nutrition.js';
import wellbeing from './wellbeing.js';
import sensory from './sensory.js';

export const ALL = [...motion, ...cardio, ...metabolic, ...cognitive, ...neuromotor, ...respiratory, ...sleep, ...skin, ...vision, ...hearing, ...dental, ...balance, ...nutrition, ...wellbeing, ...sensory];

let done = false;
export function registerAll() {
  if (done) return;
  register(ALL);
  done = true;
}
