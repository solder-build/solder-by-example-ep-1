"use client";

import { useState } from "react";
import { address } from "@solana/kit";
import { makeEscrow } from "@/utils/escrow";
import { useWalletAccountTransactionSendingSigner } from "@solana/react";
import { UiWalletAccount } from "@wallet-standard/react";
import { connect } from "solana-kite";

// Token list for dropdown
interface Token {
  name: string;
  symbol: string;
  mint: string;
  decimals: number;
}

const AVAILABLE_TOKENS: Token[] = [
  {
    name: "Sample Token A",
    symbol: "TOKENA",
    mint: "5FLL4MeCTsaB6vM6pFdGQSmpJVLVFB8uXEV9QSKS2Xhe",
    decimals: 9
  },
  {
    name: "Sample Token B",
    symbol: "TOKENB",
    mint: "2x9EXxnwnaMhLhpzprBb9oejfrc8iLMWaMeHm9A2rQ2K",
    decimals: 9
  },
];

export function MakeButton({ selectedAccount, connection }: { selectedAccount: UiWalletAccount, connection: ReturnType<typeof connect> }) {
  const [showMakeModal, setShowMakeModal] = useState(false);
  const [makeFormData, setMakeFormData] = useState({
    depositToken: "",
    requestToken: "",
    depositAmount: "",
    requestAmount: "",
    depositDecimal: 1,
    requestDecimal: 1
  });

  const signer = useWalletAccountTransactionSendingSigner(selectedAccount, 'solana:localnet');

  // Don't render if wallet is not connected
  if (!selectedAccount) {
    return null;
  }

  const handleMakeEscrow = async () => {
    if (!signer) {
      alert("Please connect your wallet first");
      return;
    }

    // Validate form inputs
    if (!makeFormData.depositToken || !makeFormData.requestToken || !makeFormData.depositAmount || !makeFormData.requestAmount) {
      alert("Please fill in all fields");
      return;
    }

    try {

      await makeEscrow({
        connection: connection,
        makerSigner: signer,
        tokenAMintAddress: address(makeFormData.depositToken),
        tokenBMintAddress: address(makeFormData.requestToken),
        askAmount: BigInt(Number(makeFormData.requestAmount) * 10 ** makeFormData.requestDecimal),
        depositAmount: BigInt(Number(makeFormData.depositAmount) * 10 ** makeFormData.depositDecimal),
      });

      // Close modal and reset form
      setShowMakeModal(false);
      setMakeFormData({
        depositToken: "",
        requestToken: "",
        depositAmount: "",
        requestAmount: "",
        depositDecimal: 1,
        requestDecimal: 1,
      });

      alert("Escrow created successfully!");
    } catch (error) {
      console.error("Error creating escrow:", error);
      alert("Failed to create escrow. Please check the console for details.");
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMakeModal(true)}
        className="rounded-lg bg-green-600 px-6 py-2.5 font-semibold text-white transition-all hover:bg-green-700"
      >
        Make
      </button>

      {/* Make Escrow Modal */}
      {showMakeModal && (
        <div className="absolute right-0 top-full mt-2 z-50 w-96 overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.1)]">
          <div className="border-b border-zinc-700 bg-zinc-900/50 px-6 py-4">
            <h2 className="text-xl font-bold text-white">Create New Escrow</h2>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block mb-2 text-sm font-semibold text-zinc-300">
                Deposit Token
              </label>
              <select
                value={makeFormData.depositToken}
                onChange={(e) => {
                  setMakeFormData({ ...makeFormData, depositToken: e.target.value, depositDecimal: AVAILABLE_TOKENS.find((token) => token.mint === e.target.value)?.decimals || 1 })
                }}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-white transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="" className="bg-zinc-900">Select token...</option>
                {AVAILABLE_TOKENS.map((token) => (
                  <option key={token.mint} value={token.mint} className="bg-zinc-900">
                    {token.symbol} - {token.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-zinc-300">
                Deposit Amount
              </label>
              <input
                type="text"
                value={makeFormData.depositAmount}
                onChange={(e) => setMakeFormData({ ...makeFormData, depositAmount: e.target.value })}
                placeholder="e.g., 1000000"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-white placeholder-zinc-500 transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
              <p className="mt-1 text-xs text-zinc-500">Amount in token base units</p>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-zinc-300">
                Request Token
              </label>
              <select
                value={makeFormData.requestToken}
                onChange={(e) => {
                  setMakeFormData({ ...makeFormData, requestToken: e.target.value, requestDecimal: AVAILABLE_TOKENS.find((token) => token.mint === e.target.value)?.decimals || 1 })
                }}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-white transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="" className="bg-zinc-900">Select token...</option>
                {AVAILABLE_TOKENS.map((token) => (
                  <option key={token.mint} value={token.mint} className="bg-zinc-900">
                    {token.symbol} - {token.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-zinc-300">
                Request Amount
              </label>
              <input
                type="text"
                value={makeFormData.requestAmount}
                onChange={(e) => setMakeFormData({ ...makeFormData, requestAmount: e.target.value })}
                placeholder="e.g., 2000000"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-white placeholder-zinc-500 transition-all focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
              <p className="mt-1 text-xs text-zinc-500">Amount in token base units</p>
            </div>
          </div>

          <div className="border-t border-zinc-700 bg-zinc-900/50 px-6 py-4 flex justify-end gap-3">
            <button
              onClick={() => {
                setShowMakeModal(false);
                setMakeFormData({
                  depositToken: "",
                  requestToken: "",
                  depositAmount: "",
                  requestAmount: "",
                  depositDecimal: 1,
                  requestDecimal: 1,
                });
              }}
              className="rounded-lg border border-zinc-700 px-6 py-2.5 font-semibold text-zinc-300 transition-all hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              onClick={handleMakeEscrow}
              className="rounded-lg bg-green-600 px-6 py-2.5 font-semibold text-white transition-all hover:bg-green-700"
            >
              Create Escrow
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

