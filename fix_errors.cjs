const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// The catch blocks for (err: unknown) or (error: unknown)
code = code.replace(/err\.message/g, '(err instanceof Error ? err.message : String(err))');
code = code.replace(/error\.message/g, '(error instanceof Error ? error.message : String(error))');

fs.writeFileSync('server.ts', code);
