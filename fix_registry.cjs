const fs = require('fs');
let code = fs.readFileSync('src/components/AssetRegistry.tsx', 'utf8');

code = code.replace("import { Activity } from 'lucide-react';\n\n  return (", "  return (");
code = code.replace("import { Database", "import { Activity, Database");

fs.writeFileSync('src/components/AssetRegistry.tsx', code);
