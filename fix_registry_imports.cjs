const fs = require('fs');
let code = fs.readFileSync('src/components/AssetRegistry.tsx', 'utf8');

// The original import might have been overwritten poorly.
// Let's ensure proper recharts imports.
code = code.replace(/import \{ ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip \} from 'recharts';/, "import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';");

fs.writeFileSync('src/components/AssetRegistry.tsx', code);

// Fix QRAssetGenerator import in App.tsx
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(/import \{ QRAssetGenerator \} from '\.\/components\/QRAssetGenerator';/g, "import QRAssetGenerator from './components/QRAssetGenerator';");
fs.writeFileSync('src/App.tsx', appCode);

