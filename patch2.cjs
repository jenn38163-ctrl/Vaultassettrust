const fs = require('fs');
const content = fs.readFileSync('src/components/Reconciliation.tsx', 'utf8');

let newContent = content.replace(
  "const [fraudTab, setFraudTab] = useState<'identity_verification' | 'account_verification'>('identity_verification');",
  "const [fraudTab, setFraudTab] = useState<'identity_verification' | 'account_verification'>('identity_verification');\n  const [allDataTab, setAllDataTab] = useState<'add_account_widget' | 'alert_resolution_widget' | 'instant_verification'>('add_account_widget');\n  const [signatureTab, setSignatureTab] = useState<'signature_international'>('signature_international');"
);

newContent = newContent.replace(
  "import { fraudOrchestrationSchemas } from '../data/fraudOrchestrationSchemas';",
  "import { fraudOrchestrationSchemas } from '../data/fraudOrchestrationSchemas';\nimport { allDataSchemas } from '../data/allDataSchemas';"
);

fs.writeFileSync('src/components/Reconciliation.tsx', newContent);
