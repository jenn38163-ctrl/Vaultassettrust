const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace("return acc + (curr.weight * price);", "return acc + (parseFloat(curr.weight) * price);");

fs.writeFileSync('src/App.tsx', content);
