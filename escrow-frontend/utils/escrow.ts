import * as escrowProgramClient from "@/clients/js/src/generated";
import { address, Address, TransactionSendingSigner } from "@solana/kit";
import { ESCROW_PROGRAM_ID } from "./constants";
import { connect } from "solana-kite";

export async function makeEscrow({
  connection,
  makerSigner,
  tokenAMintAddress,
  tokenBMintAddress,
  askAmount,
  depositAmount
}: {
  connection: ReturnType<typeof connect>
  makerSigner: TransactionSendingSigner,
  tokenAMintAddress: Address,
  tokenBMintAddress: Address,
  askAmount: bigint,
  depositAmount: bigint
}) {

  const seed = BigInt(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER));

  // get escrow PDA
  const { pda: escrowPda } = await connection.getPDAAndBump(
    address(ESCROW_PROGRAM_ID),
    ["escrow", makerSigner.address, seed]
  );

  // get event authority PDA
  const {pda: eventAuthorityPda} = await connection.getPDAAndBump(
    address(ESCROW_PROGRAM_ID),
    ["__event_authority"]
  )

  const makerAtaA = await connection.getTokenAccountAddress(makerSigner.address, tokenAMintAddress);
  const vaultAta = await connection.getTokenAccountAddress(escrowPda, tokenAMintAddress);


  const makeInstruction = escrowProgramClient.getMakeInstruction({
    maker: makerSigner,
    escrow: escrowPda,
    mintA: tokenAMintAddress,
    mintB: tokenBMintAddress,
    makerAtaA,
    vault: vaultAta,
    eventAuthority: eventAuthorityPda,
    program: address(ESCROW_PROGRAM_ID),
    seed,
    receive: askAmount,
    amount: depositAmount
  })

  return await connection.sendTransactionFromInstructionsWithWalletApp({
    feePayer: makerSigner,
    instructions: [makeInstruction],
  });
}

export async function takeEscrow({
  connection,
  takerSigner,
  makerAddress,
  escrowAddress,
  tokenAMintAddress,
  tokenBMintAddress,
}: {
  connection: ReturnType<typeof connect>
  takerSigner: TransactionSendingSigner
  makerAddress: Address
  escrowAddress: Address
  tokenAMintAddress: Address
  tokenBMintAddress: Address
  askAmount: number
  depositAmount: bigint
}) {

  // get event authority PDA
  const {pda: eventAuthorityPda} = await connection.getPDAAndBump(
    address(ESCROW_PROGRAM_ID),
    ["__event_authority"]
  )

  const vaultAta = await connection.getTokenAccountAddress(escrowAddress, tokenAMintAddress);
  const takerAtaA = await connection.getTokenAccountAddress(takerSigner.address, tokenAMintAddress);
  const takerAtaB = await connection.getTokenAccountAddress(takerSigner.address, tokenBMintAddress);
  const makerAtaB = await connection.getTokenAccountAddress(makerAddress, tokenBMintAddress);


  const takeInstruction = escrowProgramClient.getTakeInstruction({
    taker: takerSigner,
    maker: makerAddress,
    escrow: escrowAddress,
    mintA: tokenAMintAddress,
    mintB: tokenBMintAddress,
    vault: vaultAta,
    takerAtaA: takerAtaA,
    takerAtaB: takerAtaB,
    makerAtaB: makerAtaB,
    eventAuthority: eventAuthorityPda,
    program: address(ESCROW_PROGRAM_ID)
  })

  return await connection.sendTransactionFromInstructionsWithWalletApp({
    feePayer: takerSigner,
    instructions: [takeInstruction],
  });
} 