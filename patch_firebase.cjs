const fs = require('fs');
let code = fs.readFileSync('src/lib/firebase.ts', 'utf8');

// Replace export const db = _db; with something that guarantees an object
code = code.replace('export const db = _db;', `
export const db = new Proxy({}, {
  get: (target, prop) => {
    if (!_db) {
      console.warn("DB WAS UNDEFINED AT ACCESS TIME. TRYING TO INITIALIZE.");
      try { _db = databaseId ? getFirestore(app, databaseId) : getFirestore(app); } catch(e) {}
    }
    return _db[prop];
  }
});
`);

fs.writeFileSync('src/lib/firebase.ts', code);
