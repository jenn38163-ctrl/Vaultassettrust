const fs = require('fs');
const ts = require('typescript');

const file = 'src/App.tsx';
const code = fs.readFileSync(file, 'utf8');
const sourceFile = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);

function visit(node) {
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
    const text = node.expression.text;
    if (text === 'useState' || text === 'useEffect') {
      let current = node.parent;
      let functionParent = null;
      while (current) {
        if (ts.isFunctionDeclaration(current) || ts.isArrowFunction(current) || ts.isFunctionExpression(current)) {
          functionParent = current;
          break;
        }
        current = current.parent;
      }

      if (functionParent) {
        let name = "Anonymous";
        if (ts.isFunctionDeclaration(functionParent) && functionParent.name) name = functionParent.name.text;
        else if (functionParent.parent && ts.isVariableDeclaration(functionParent.parent) && ts.isIdentifier(functionParent.parent.name)) name = functionParent.parent.name.text;
        
        if (!name.match(/^[A-Z]/) && !name.startsWith('use')) {
          const { line } = sourceFile.getLineAndCharacterOfPosition(node.pos);
          console.log(`Hook ${text} inside non-component function '${name}' at line ${line + 1}`);
        }
      }
    }
  }
  ts.forEachChild(node, visit);
}
visit(sourceFile);
