import { useEffect, useState } from "react";
import {
  connectWallet,
  getConnectedWallet,
  isMetaMaskInstalled,
  setupMetaMaskListeners,
} from "@/lib/web3";

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isMetaMaskInstalled: boolean;
}

/**
 * Hook to manage wallet connection and state
 */
export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    isMetaMaskInstalled: isMetaMaskInstalled(),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Check for connected wallet on mount
  useEffect(() => {
    const checkWallet = async () => {
      try {
        const address = await getConnectedWallet();
        setWallet(prev => ({
          ...prev,
          address,
          isConnected: !!address,
        }));
      } catch (err) {
        console.error("Failed to check wallet:", err);
      }
    };

    checkWallet();

    // Setup listeners for account/chain changes
    const cleanup = setupMetaMaskListeners(
      (accounts: string[]) => {
        setWallet(prev => ({
          ...prev,
          address: accounts.length > 0 ? accounts[0] : null,
          isConnected: accounts.length > 0,
        }));
      },
      (chainId: string) => {
        // Handle chain change if needed
        console.log("Chain changed to:", chainId);
      }
    );

    return cleanup;
  }, []);

  const connect = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const address = await connectWallet();
      setWallet(prev => ({
        ...prev,
        address,
        isConnected: true,
      }));
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setWallet(prev => ({
      ...prev,
      address: null,
      isConnected: false,
    }));
  };

  return {
    ...wallet,
    connect,
    disconnect,
    isLoading,
    error,
  };
}
