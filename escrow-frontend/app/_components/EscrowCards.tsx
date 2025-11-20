"use client";

import type { Address } from "@solana/kit";
import { useSolana } from "../_contexts/SolanaProvider";
import { takeEscrow } from "@/utils/escrow";
import { useWalletAccountTransactionSendingSigner } from "@solana/react";
import { SERVER_URL } from "@/utils/constants";

interface Escrow {
  id: number;
  escrowIndex: number;
  status: "ACTIVE" | "COMPLETED" | "REFUNDED";
  maker: Address;
  escrowAddress: Address;
  offeringAmount: bigint;
  offeringMint: Address;
  requestingAmount: bigint;
  requestingMint: Address;
  seed: bigint;
  timestamp: string;
  createdAt: string;
}

interface EscrowCardsProps {
  escrows: Escrow[];
  searchTerm: string;
}

export function EscrowCards({ escrows, searchTerm }: EscrowCardsProps) {
  const { selectedAccount, connection } = useSolana();



  // Don't render if wallet is not connected
  if (!selectedAccount) {
    return (
      <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 py-12 text-center">
        <p className="text-zinc-400 mb-2">Connect your wallet to view and interact with escrows</p>
      </div>
    );
  }

  const truncateAddress = (addr: Address) => {
    const str = addr;
    return `${str.slice(0, 4)}...${str.slice(-4)}`;
  };

  const filterEscrows = (escrows: Escrow[]): Escrow[] => {
    if (!searchTerm) return escrows;
    return escrows.filter((escrow) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        escrow.escrowAddress.toLowerCase().includes(searchLower) ||
        escrow.maker.toLowerCase().includes(searchLower) ||
        escrow.id.toString().toLowerCase().includes(searchLower)
      );
    });
  };

  const filteredEscrows = filterEscrows(escrows);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const signer = useWalletAccountTransactionSendingSigner(selectedAccount, 'solana:localnet');

  const handleTake = async (escrow: Escrow) => {
    if (!signer) {
      alert("Please connect your wallet first");
      return;
    }
    if (!connection) {
      alert("Please connect to a network first");
      return;
    }
    const signature = await takeEscrow({
      connection: connection,
      takerSigner: signer,
      makerAddress: escrow.maker,
      escrowAddress: escrow.escrowAddress,
      tokenAMintAddress: escrow.offeringMint,
      tokenBMintAddress: escrow.requestingMint,
      askAmount: Number(escrow.offeringAmount),
      depositAmount: escrow.requestingAmount,
    });
    console.log(signature);

    if (signature) {

      // After successfully taking the escrow, call the backend API to remove it from the server database.
      try {
        await fetch(`${SERVER_URL}/escrows/${escrow.escrowAddress}`, {
          method: "DELETE",
        });
      } catch (err) {
        // Optionally, display/log error but don't block UI alert.
        console.error("Failed to delete escrow from server:", err);
      }


      alert("Escrow taken successfully!");
    } else {
      alert("Failed to take escrow. Please check the console for details.");
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {filteredEscrows.map((escrow) => {
        return (
          <div
            key={escrow.id}
            className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800/50 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10"
          >
            <div className="p-6">

              <div className="mb-4 space-y-3">
                <div>
                  <p className="text-xs text-zinc-500">Maker</p>
                  <p className="font-mono text-sm text-zinc-300">{truncateAddress(escrow.maker)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Escrow Address</p>
                  <p className="font-mono text-sm text-zinc-300">{truncateAddress(escrow.escrowAddress)}</p>
                </div>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-3 rounded-lg bg-zinc-900/50 p-4">
                <div>
                  <p className="text-xs text-zinc-500">Offering</p>
                  <p className="mt-1 font-mono text-sm text-purple-400">{(Number(escrow.offeringAmount) / Number(10 ** 9)).toString()}</p>
                  <p className="text-xs text-zinc-600">{truncateAddress(escrow.offeringMint)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Requesting</p>
                  <p className="mt-1 font-mono text-sm text-blue-400">{(Number(escrow.requestingAmount) / Number(10 ** 9)).toString()}</p>
                  <p className="text-xs text-zinc-600">{truncateAddress(escrow.requestingMint)}</p>
                </div>
              </div>

              <div className="mb-4 text-xs text-zinc-500">
                Seed: <span className="font-mono text-zinc-400">{escrow.seed.toString()}</span>
              </div>

              <div className="flex gap-2">
                <button onClick={() => handleTake(escrow)} className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-blue-700">
                  Take
                </button>
              </div>
            </div>
          </div>
        );
      })}
      {filteredEscrows.length === 0 && (
        <div className="col-span-full rounded-lg border border-zinc-700 bg-zinc-800/50 py-12 text-center text-zinc-400">
          No escrows found
        </div>
      )}
    </div>
  );
}

