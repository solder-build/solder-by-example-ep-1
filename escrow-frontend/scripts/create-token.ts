import { connect } from "solana-kite";

async function main() {
  // Create RPC connections
  const connection = connect("http://127.0.0.1:8899", "ws://127.0.0.1:8900");

  const signer = await connection.loadWalletFromFile("./minter-wallet.json");

  // mint token A
  const mintAddress = await connection.createTokenMint({
  mintAuthority: signer,
    decimals: 9,
    useTokenExtensions: false,
  });
  console.log("Token created successfully", mintAddress);
}

main().catch((error) => {
  console.error("Error minting tokens:", error);
  process.exit(1);
});