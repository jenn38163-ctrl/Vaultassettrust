const fs = require('fs');
let content = fs.readFileSync('src/components/FidelityBudgetAllocations.tsx', 'utf8');

content = content.replace("import React, { useState, useMemo } from 'react';", "import React, { useState, useMemo } from 'react';\nimport { BudgetCategory } from '../types';");

content = content.replace(/export interface BudgetCategory \{[\s\S]*?description: string;\n\}/, '');

fs.writeFileSync('src/components/FidelityBudgetAllocations.tsx', content);
