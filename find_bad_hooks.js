const fs = require('fs');

const code = fs.readFileSync('src/App.tsx', 'utf8');

// Quick check for standard React hook rules violations
// E.g., Component() instead of <Component />
const lines = code.split('\n');
lines.forEach((line, index) => {
  if (line.match(/[A-Z][a-zA-Z0-9]*\(/) && !line.includes('new ') && !line.match(/^[ \t]*function /)) {
    // This might be a component being called as a function.
    // e.g. return MyComponent()
    // console.log(`Line ${index + 1}: ${line}`);
  }
});
