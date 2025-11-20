"use client";

import { useState, useRef, useEffect } from "react";
import { useSolana } from "../_contexts/SolanaProvider";
import { useConnect, useDisconnect, type UiWallet } from "@wallet-standard/react";

function truncateAddress(address: string): string {
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

// SVG Icons
const WalletIconSvg = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const LogOutIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </svg>
);

function WalletAvatar({
  wallet,
  size = "md"
}: {
  wallet: UiWallet;
  size?: "sm" | "md";
}) {
  const sizeClass = size === "sm" ? "w-4 h-4" : "w-6 h-6";
  const textSize = size === "sm" ? "text-[8px]" : "text-xs";
  
  return (
    <div className={`${sizeClass} rounded-full overflow-hidden flex items-center justify-center bg-gray-200 text-gray-600 font-semibold`}>
      {wallet.icon ? (
        <img src={wallet.icon} alt={`${wallet.name} icon`} className="w-full h-full object-cover" />
      ) : (
        <span className={textSize}>{wallet.name.slice(0, 2).toUpperCase()}</span>
      )}
    </div>
  );
}

function WalletMenuItem({
  wallet,
  onConnect
}: {
  wallet: UiWallet;
  onConnect: () => void;
}) {
  const { setWalletAndAccount } = useSolana();
  const [isConnecting, connect] = useConnect(wallet);

  const handleConnect = async () => {
    if (isConnecting) return;

    try {
      const accounts = await connect();

      if (accounts && accounts.length > 0) {
        const account = accounts[0];
        setWalletAndAccount(wallet, account);
        onConnect();
      }
    } catch (err) {
      console.error(`Failed to connect ${wallet.name}:`, err);
    }
  };

  return (
    <button
      style={{
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 12px',
        fontSize: '14px',
        outline: 'none',
        border: 'none',
        background: 'transparent',
        cursor: isConnecting ? 'default' : 'pointer',
        opacity: isConnecting ? 0.5 : 1,
        transition: 'background-color 0.15s ease',
        color: '#1f2937',
      }}
      onClick={handleConnect}
      disabled={isConnecting}
      onMouseEnter={(e) => {
        if (!isConnecting) {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <WalletAvatar wallet={wallet} size="md" />
        <span style={{ fontWeight: 500, color: '#1f2937' }}>{wallet.name}</span>
      </div>
    </button>
  );
}

function DisconnectButton({
  wallet,
  onDisconnect
}: {
  wallet: UiWallet;
  onDisconnect: () => void;
}) {
  const { setWalletAndAccount } = useSolana();
  const [isDisconnecting, disconnect] = useDisconnect(wallet);

  const handleDisconnect = async () => {
    try {
      await disconnect();
      setWalletAndAccount(null, null);
      onDisconnect();
    } catch (err) {
      console.error("Failed to disconnect wallet:", err);
    }
  };

  return (
    <button
      style={{
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        padding: '8px 12px',
        fontSize: '14px',
        color: '#dc2626',
        background: 'transparent',
        border: 'none',
        cursor: isDisconnecting ? 'default' : 'pointer',
        opacity: isDisconnecting ? 0.5 : 1,
        transition: 'background-color 0.15s ease',
      }}
      onClick={handleDisconnect}
      disabled={isDisconnecting}
      onMouseEnter={(e) => {
        if (!isDisconnecting) {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <LogOutIcon />
      <span style={{ marginLeft: '8px' }}>Disconnect</span>
    </button>
  );
}

export function WalletConnectButton() {
  const { wallets, selectedWallet, selectedAccount, isConnected } = useSolana();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minWidth: '200px',
          padding: '12px 24px',
          fontSize: '18px',
          fontWeight: 600,
          color: 'white',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        }}
      >
        {isConnected && selectedWallet && selectedAccount ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <WalletAvatar wallet={selectedWallet} size="sm" />
              <span style={{ fontFamily: 'monospace', fontSize: '16px' }}>
                {truncateAddress(selectedAccount.address)}
              </span>
            </div>
            <ChevronDownIcon />
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <WalletIconSvg />
              <span>Connect Wallet</span>
            </div>
            <ChevronDownIcon />
          </>
        )}
      </button>

      {dropdownOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: '280px',
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            zIndex: 9999,
            overflow: 'hidden',
          }}
        >
          {wallets.length === 0 ? (
            <p
              style={{
                fontSize: '14px',
                color: '#6b7280',
                padding: '16px',
                textAlign: 'center',
              }}
            >
              No wallets detected
            </p>
          ) : (
            <>
              {!isConnected ? (
                <>
                  <div
                    style={{
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#374151',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Available Wallets
                  </div>
                  <div style={{ height: '1px', backgroundColor: '#e5e7eb' }} />
                  {wallets.map((wallet, index) => (
                    <WalletMenuItem
                      key={`${wallet.name}-${index}`}
                      wallet={wallet}
                      onConnect={() => setDropdownOpen(false)}
                    />
                  ))}
                </>
              ) : (
                selectedWallet &&
                selectedAccount && (
                  <>
                    <div
                      style={{
                        padding: '8px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: '#374151',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      Connected Wallet
                    </div>
                    <div style={{ height: '1px', backgroundColor: '#e5e7eb' }} />
                    <div style={{ padding: '8px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <WalletAvatar wallet={selectedWallet} size="md" />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '14px', fontWeight: 500, color: '#1f2937' }}>
                            {selectedWallet.name}
                          </span>
                          <span
                            style={{
                              fontSize: '12px',
                              color: '#6b7280',
                              fontFamily: 'monospace',
                            }}
                          >
                            {truncateAddress(selectedAccount.address)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div style={{ height: '1px', backgroundColor: '#e5e7eb' }} />
                    <DisconnectButton
                      wallet={selectedWallet}
                      onDisconnect={() => setDropdownOpen(false)}
                    />
                  </>
                )
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}