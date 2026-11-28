
const AdmZip = require('adm-zip');
const path = require('path');
const zipFile = process.argv[2];
const outDir = process.argv[3];

if (!zipFile || !outDir) {
    console.error('Usage: node unzip.js <zipFile> <outDir>');
    process.exit(1);
}

const zip = new AdmZip(zipFile);
zip.extractAllTo(outDir, true);
console.log(`Extracted to ${outDir}`);
