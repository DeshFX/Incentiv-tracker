// Incentiv Chain Configuration
export const INCENTIV_CHAIN = {
  chainId: 24101,
  chainIdHex: "0x5e25",
  rpcUrl: "https://rpc.incentiv.io",
  archiveRpcUrl: "https://rpc-archive.incentiv.io",
  explorerUrl: "https://explorer.incentiv.io",
  blockscoutApiUrl: "https://explorer.incentiv.io/api/v2",
  statsApiUrl: "https://explorer.incentiv.io/api/v1",
  currencySymbol: "CENT",
  currencyDecimals: 18,
};

// Declare window.ethereum for MetaMask
declare global {
  interface Window {
    ethereum?: any;
  }
}

/**
 * Get current gas price from Incentiv chain in Wei
 */
export async function getGasPrice(): Promise<bigint> {
  try {
    const response = await fetch(INCENTIV_CHAIN.rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "eth_gasPrice",
        params: [],
        id: 1,
      }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message);
    }

    // Convert hex string to bigint
    return BigInt(data.result);
  } catch (error) {
    console.error("Failed to get gas price:", error);
    throw error;
  }
}

/**
 * Convert Wei to Gwei
 */
export function weiToGwei(wei: bigint): number {
  return Number(wei) / 1e9;
}

/**
 * Convert Gwei to Wei
 */
export function gweiToWei(gwei: number): bigint {
  return BigInt(Math.round(gwei * 1e9));
}

/**
 * Check if MetaMask is installed
 */
export function isMetaMaskInstalled(): boolean {
  return typeof window !== "undefined" && !!window.ethereum;
}

/**
 * Request wallet connection to Incentiv chain
 */
export async function connectWallet(): Promise<string> {
  if (!isMetaMaskInstalled()) {
    throw new Error("MetaMask is not installed");
  }

  try {
    // Request account access
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts returned");
    }

    // Switch to Incentiv chain
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: INCENTIV_CHAIN.chainIdHex }],
      });
    } catch (switchError: any) {
      // If chain doesn't exist, add it
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: INCENTIV_CHAIN.chainIdHex,
              chainName: "Incentiv",
              rpcUrls: [INCENTIV_CHAIN.rpcUrl],
              blockExplorerUrls: [INCENTIV_CHAIN.explorerUrl],
              nativeCurrency: {
                name: "Incentiv",
                symbol: INCENTIV_CHAIN.currencySymbol,
                decimals: INCENTIV_CHAIN.currencyDecimals,
              },
            },
          ],
        });
      } else {
        throw switchError;
      }
    }

    return accounts[0];
  } catch (error) {
    console.error("Failed to connect wallet:", error);
    throw error;
  }
}

/**
 * Get connected wallet address
 */
export async function getConnectedWallet(): Promise<string | null> {
  if (!isMetaMaskInstalled()) {
    return null;
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });

    return accounts && accounts.length > 0 ? accounts[0] : null;
  } catch (error) {
    console.error("Failed to get connected wallet:", error);
    return null;
  }
}

/**
 * Fetch transactions from Blockscout API
 */
export async function fetchTransactions(
  walletAddress?: string,
  page: number = 1,
  pageSize: number = 25
) {
  try {
    let url = `${INCENTIV_CHAIN.blockscoutApiUrl}/transactions?page=${page}&page_size=${pageSize}`;

    if (walletAddress) {
      url = `${INCENTIV_CHAIN.blockscoutApiUrl}/addresses/${walletAddress}/transactions?page=${page}&page_size=${pageSize}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to fetch transactions:", error);
    throw error;
  }
}

/**
 * Generate mock chart data for demonstration
 */
function generateMockChartData() {
  const data = [];
  const now = Date.now();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000);
    data.push([
      Math.floor(date.getTime() / 1000),
      Math.floor(Math.random() * 5000 + 1000),
    ]);
  }
  return { chart: data };
}

/**
 * Fetch transaction volume chart from Stats API
 */
export async function fetchTransactionChart(
  chartName: string = "transactions"
) {
  try {
    const response = await fetch(
      `${INCENTIV_CHAIN.statsApiUrl}/lines/${chartName}`
    );

    if (!response.ok) {
      console.warn(
        `Stats API returned ${response.status}, using mock data`
      );
      return generateMockChartData();
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to fetch transaction chart, using mock data:", error);
    return generateMockChartData();
  }
}

/**
 * Setup MetaMask event listeners
 */
export function setupMetaMaskListeners(
  onAccountsChanged?: (accounts: string[]) => void,
  onChainChanged?: (chainId: string) => void
) {
  if (!isMetaMaskInstalled()) return;

  if (onAccountsChanged) {
    window.ethereum.on("accountsChanged", onAccountsChanged);
  }

  if (onChainChanged) {
    window.ethereum.on("chainChanged", onChainChanged);
  }

  return () => {
    if (onAccountsChanged) {
      window.ethereum.removeListener("accountsChanged", onAccountsChanged);
    }
    if (onChainChanged) {
      window.ethereum.removeListener("chainChanged", onChainChanged);
    }
  };
}
