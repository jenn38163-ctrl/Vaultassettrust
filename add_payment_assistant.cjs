const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentGalaxy.tsx', 'utf8');

code = code.replace("import { StepUpAuthOverlay } from './StepUpAuthOverlay';", "import { StepUpAuthOverlay } from './StepUpAuthOverlay';\nimport { PaymentAssistant } from './PaymentAssistant';");

code = code.replace("        )}\n      </AnimatePresence>\n    </div>\n  );\n}", "        )}\n      </AnimatePresence>\n      <PaymentAssistant />\n    </div>\n  );\n}");

fs.writeFileSync('src/components/PaymentGalaxy.tsx', code);
