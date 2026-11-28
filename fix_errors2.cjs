const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(/err\.message/g, '(err instanceof Error ? err.message : String(err))');
code = code.replace(/e\.message/g, '(e instanceof Error ? e.message : String(e))');
code = code.replace(/loyErr\.message/g, '(loyErr instanceof Error ? loyErr.message : String(loyErr))');

fs.writeFileSync('server.ts', code);
