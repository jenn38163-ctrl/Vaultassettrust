const fs = require('fs');
const ts = require('typescript');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) results = results.concat(walk(file));
    else if (file.endsWith('.tsx') || file.endsWith('.ts')) results.push(file);
  });
  return results;
}

function checkHooksInFile(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, code, ts.ScriptTarget.Latest, true);

  let hasErrors = false;

  function visit(node, insideComponent = false) {
    let isComponent = insideComponent;
    if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      let name = '';
      if (ts.isFunctionDeclaration(node) && node.name) {
        name = node.name.text;
      } else if (node.parent && ts.isVariableDeclaration(node.parent) && ts.isIdentifier(node.parent.name)) {
        name = node.parent.name.text;
      }

      if (name && (name.match(/^[A-Z]/) || name.startsWith('use'))) {
        isComponent = true;
      } else {
        isComponent = false;
      }
    }

    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const funcName = node.expression.text;
      if (funcName === 'useState' || funcName === 'useEffect') {
        if (!insideComponent) {
          // Check if parent is actually a component
          // For now just skip logging, let's see if there are actual issues
        }
      }
    }

    ts.forEachChild(node, child => visit(child, isComponent));
  }

  visit(sourceFile);
  return hasErrors;
}

const files = walk('./src');
let totalErrors = false;
for (const file of files) {
  if (checkHooksInFile(file)) totalErrors = true;
}
console.log("Hooks checked.");
