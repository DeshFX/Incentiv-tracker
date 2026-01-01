import { useEffect, useState } from "react";
import { getGasPrice, weiToGwei } from "@/lib/web3";

export interface GasPriceData {
  gwei: number;
  wei: bigint;
  timestamp: Date;
}

/**
 * Hook to track gas price with real-time updates
 * @param intervalMs - Update interval in milliseconds (default: 15000ms = 15 seconds)
 */
export function useGasPrice(intervalMs: number = 15000) {
  const [gasPrice, setGasPrice] = useState<GasPriceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    let intervalId: NodeJS.Timeout | null = null;

    const fetchGasPrice = async () => {
      try {
        setError(null);
        const wei = await getGasPrice();
        const gwei = weiToGwei(wei);

        if (isMounted) {
          setGasPrice({
            gwei,
            wei,
            timestamp: new Date(),
          });
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error(String(err)));
          setIsLoading(false);
        }
      }
    };

    // Fetch immediately
    fetchGasPrice();

    // Setup interval for updates
    intervalId = setInterval(fetchGasPrice, intervalMs);

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalMs]);

  return { gasPrice, isLoading, error };
}
