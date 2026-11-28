const fs = require('fs');

const code = fs.readFileSync('src/App.tsx', 'utf8');

// Looking for cases where useState or useEffect are inside handle* or onClick or setTimeout
const lines = code.split('\n');
lines.forEach((line, i) => {
  if ((line.includes('useState(') || line.includes('useEffect(')) && !line.match(/const \[.*\] = useState/)) {
    // maybe it's not a standard hook declaration?
  }
  
  if (line.match(/setTimeout\(\(\) => \{/) || line.match(/const handle[A-Z]\w* = /)) {
    // Let's just output the line numbers of hooks and see if they are deep inside functions.
  }
});
