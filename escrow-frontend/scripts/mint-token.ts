import { address } from "@solana/kit";
import { connect } from "solana-kite";

async function main() {
  // Create RPC connections
  const connection = connect("http://127.0.0.1:8899", "ws://127.0.0.1:8900");

  const signer = await connection.loadWalletFromFile("./minter-wallet.json");


  // mint token A
  const tokenAMintSignature = await connection.mintTokens(
    address("5FLL4MeCTsaB6vM6pFdGQSmpJVLVFB8uXEV9QSKS2Xhe"),
    signer,
    BigInt(1000000000000000),
    address("3yfEkerzEcDvn1rMmuT3JZ5FbbCzYnbBma8Y1knHEUiT"),
    false
  );
  console.log("Token A minted successfully", tokenAMintSignature);

  // mint token B
  const tokenBMinSignature = await connection.mintTokens(
    address("2x9EXxnwnaMhLhpzprBb9oejfrc8iLMWaMeHm9A2rQ2K"),
    signer,
    BigInt(1000000000000000),
    address("3yfEkerzEcDvn1rMmuT3JZ5FbbCzYnbBma8Y1knHEUiT"),
    false
  );

  console.log("Token B minted successfully", tokenBMinSignature);
}

main().catch((error) => {
  console.error("Error minting tokens:", error);
  process.exit(1);
});