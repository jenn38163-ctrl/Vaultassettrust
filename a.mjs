
import { b } from './b.mjs';
import { db } from './firebase.mjs';

console.log("a.mjs evaluating, db is:", db);

export const a = 'a';

export const purge = () => {
  console.log("Purge called! db is:", db);
}
