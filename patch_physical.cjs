const fs = require('fs');

const physicalLayoutData = `
export const PHYSICAL_LAYOUT = [
  { id: 'AG-SCRP-RECO', metal: 'SILVER', weight: '1000 oz', status: 'VERIFIED', giai: 'urn:epc:id:giai:0860000.AGSCRP' },
  { id: 'AU-ALLOC-01', metal: 'GOLD', weight: '100 oz', status: 'VERIFIED', giai: 'urn:epc:id:giai:0860000.AU001' },
  { id: 'AG-BULL-048', metal: 'SILVER', weight: '500 oz', status: 'VERIFIED', giai: 'urn:epc:id:giai:0860000.ASST-003SLV-CMX-994' },
  { id: 'PT-BULL-001', metal: 'PLATINUM', weight: '50 oz', status: 'PENDING', giai: 'urn:epc:id:giai:0860000.PT001' }
];
`;

let code = fs.readFileSync('src/constants.ts', 'utf8');
code = code.replace(/export const PHYSICAL_LAYOUT = \[[\s\S]*?\];/, physicalLayoutData);
fs.writeFileSync('src/constants.ts', code);

