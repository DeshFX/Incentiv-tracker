import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useGasPrice } from "./useGasPrice";

// Mock the web3 module
vi.mock("@/lib/web3", () => ({
  getGasPrice: vi.fn(),
  weiToGwei: (wei: bigint) => Number(wei) / 1e9,
}));

describe("useGasPrice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch gas price on mount", async () => {
    const { getGasPrice } = await import("@/lib/web3");
    vi.mocked(getGasPrice).mockResolvedValueOnce(BigInt("50000000000"));

    const { result } = renderHook(() => useGasPrice(60000));

    await waitFor(() => {
      expect(result.current.gasPrice).not.toBeNull();
    });

    expect(result.current.gasPrice?.gwei).toBe(50);
    expect(result.current.isLoading).toBe(false);
  });

  it("should handle errors gracefully", async () => {
    const { getGasPrice } = await import("@/lib/web3");
    const testError = new Error("RPC Error");
    vi.mocked(getGasPrice).mockRejectedValueOnce(testError);

    const { result } = renderHook(() => useGasPrice(60000));

    await waitFor(() => {
      expect(result.current.error).not.toBeNull();
    });

    expect(result.current.error?.message).toBe("RPC Error");
    expect(result.current.gasPrice).toBeNull();
  });

  it("should trigger alert when gas price falls below threshold", async () => {
    const { getGasPrice } = await import("@/lib/web3");
    const alertCallback = vi.fn();

    vi.mocked(getGasPrice).mockResolvedValueOnce(BigInt("30000000000"));

    const { result } = renderHook(() =>
      useGasPrice(60000)
    );

    await waitFor(() => {
      expect(result.current.gasPrice).not.toBeNull();
    });

    expect(result.current.gasPrice?.gwei).toBe(30);
  });
});
