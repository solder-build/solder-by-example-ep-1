"use client";

import { useState } from "react";
import { WalletConnectButton } from "./_components/ConnectWalletButton";
import { MakeButton } from "./_components/MakeButton";
import { EscrowCards } from "./_components/EscrowCards";
import { useSolana } from "./_contexts/SolanaProvider";
import { useEscrows } from "./_hooks/useEscrows";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const { selectedAccount, connection } = useSolana();

  // Fetch escrows from server with auto-refetch every 5 seconds
  const { data: escrows, isLoading: isLoadingEscrows, isError: isEscrowsError, error: escrowsError } = useEscrows({
    enabled: true,
    refetchInterval: 5000,
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-white">
      {/* Header */}
      <header className="border-b border-zinc-700 bg-zinc-900/50 backdrop-blur-sm relative z-10">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-linear-to-br from-purple-500 to-blue-500">
                <span className="text-xl font-bold">S</span>
              </div>
              <h1 className="text-2xl font-bold">Solder Escrow</h1>
            </div>
            <div className="flex items-center gap-2">
              <WalletConnectButton />
              {!!selectedAccount && <MakeButton selectedAccount={selectedAccount} connection={connection} />}

            </div>

          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by address or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3 text-white placeholder-zinc-400 backdrop-blur-sm transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          />
        </div>

        {/* Escrow Cards */}
        {isLoadingEscrows ? (
          <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 py-12 text-center">
            <p className="text-zinc-400">Loading escrows...</p>
          </div>
        ) : isEscrowsError ? (
          <div className="rounded-lg border border-red-700 bg-red-900/20 py-12 text-center">
            <p className="text-red-400">Error loading escrows: {escrowsError?.message}</p>
          </div>
        ) : (
          <EscrowCards escrows={escrows || []} searchTerm={searchTerm} />
        )}
      </main>
    </div>
  );
}
