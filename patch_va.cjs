const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentGalaxy.tsx', 'utf8');

code = code.replace(
  "id: 'VA-002',",
  "id: 'VA-002',\n      label: 'Samsung Wallet Linked (Cash App)',\n      accountNumber: 'VA-33419022',\n      routingNumber: '021000021',\n      balance: 1450.00,\n      currency: 'USD',\n      associatedEntity: 'Personal Retail Wallet'\n    },\n    {\n      id: 'VA-003',"
);

fs.writeFileSync('src/components/PaymentGalaxy.tsx', code);
