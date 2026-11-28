import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";

// Initialize the SDK with the API key from environment variables
const circleClient = initiateDeveloperControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY || "",
} as any);

export const createNearWallet = async (walletSetId: string, count: number) => {
  return await circleClient.createWallets({
    accountType: "EOA",
    blockchains: ["NEAR-TESTNET"],
    count: count,
    walletSetId: walletSetId,
  });
};
