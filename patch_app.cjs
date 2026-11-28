const fs = require('fs');

const path = 'src/App.tsx';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('import { useNavigate, useLocation }')) {
  content = content.replace(
    "import { motion, AnimatePresence } from 'motion/react';",
    "import { motion, AnimatePresence } from 'motion/react';\nimport { useNavigate, useLocation } from 'react-router-dom';"
  );
}

// Replace the useState with useLocation and a derived state
content = content.replace(
  "const [activeMainTab, setActiveMainTab] = useState<MainTab>('OMNITRUST');",
  `const location = useLocation();
  const navigate = useNavigate();
  
  const activeMainTab = (location.pathname.substring(1) || 'OMNITRUST').toUpperCase() as MainTab;
  const setActiveMainTab = (tab: MainTab) => navigate('/' + tab.toLowerCase());`
);

fs.writeFileSync(path, content, 'utf8');
console.log("App.tsx patched for React Router.");
