const fs = require('fs');
let code = fs.readFileSync('src/lib/firebase.ts', 'utf8');

code = code.replace(/} catch \(e\) {[\s\S]*?getFirestore\(app\);\n}/, `} catch (e) {
  console.error("INITIALIZE FIRESTORE FAILED:", e);
  try {
    _db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  } catch(e2) {
    console.error("GET FIRESTORE FAILED:", e2);
  }
}`);

fs.writeFileSync('src/lib/firebase.ts', code);
