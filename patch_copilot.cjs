const fs = require('fs');
let code = fs.readFileSync('src/server/v2_ai.ts', 'utf8');

const copilotPrompt = `You are an AI Payment Assistant for the Centurion Sovereign Trust Platform.
Context: \${JSON.stringify(context)}
User message: \${message}

Provide a helpful, concise response on how to make a live payment using RTP, FedNow, ACH, Fedwire, or digital wallets like Samsung Wallet, Google Wallet, Apple Pay, and Cash App. Guide the user on how they can route funds from Cash App via Samsung Wallet integration directly to virtual accounts.`;

code = code.replace(/You are an AI Payment Assistant for the Centurion Sovereign Trust Platform\.[\s\S]*?understand routing and virtual accounts\./, copilotPrompt);

fs.writeFileSync('src/server/v2_ai.ts', code);
