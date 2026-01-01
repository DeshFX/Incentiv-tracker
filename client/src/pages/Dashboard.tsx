import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GasFeeTracker } from "@/components/GasFeeTracker";
import { TransactionTracker } from "@/components/TransactionTracker";
import { VolumeChart } from "@/components/VolumeChart";
import { SettingsPanel } from "@/components/SettingsPanel";
import { AutomationRules } from "@/components/AutomationRules";
import { useWallet } from "@/hooks/useWallet";
import { Wallet, LogOut, Settings } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { address, isConnected, connect, isLoading: walletLoading, error: walletError } = useWallet();
  const [gasAlertThreshold, setGasAlertThreshold] = useState<number | null>(null);
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);

  // Get user's gas alert
  const { data: gasAlert } = trpc.gasAlert.get.useQuery();

  const handleConnectWallet = async () => {
    try {
      await connect();
      toast.success("Wallet connected successfully!");
    } catch (error) {
      toast.error("Failed to connect wallet");
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const handleGasAlert = (currentGas: number, threshold: number) => {
    // Request browser notification
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Gas Price Alert!", {
        body: `Gas price (${currentGas.toFixed(2)} Gwei) is below your threshold (${threshold} Gwei)`,
        icon: "/favicon.ico",
      });
    }

    // Show toast notification
    toast.success(`Gas price alert: ${currentGas.toFixed(2)} Gwei < ${threshold} Gwei`);
  };

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Incentiv Hub</h1>
              <p className="text-sm text-gray-600">Gas & Trade Tracker</p>
            </div>

            <div className="flex items-center gap-4">
              {/* Wallet Connection */}
              <div className="flex items-center gap-2">
                {isConnected && address ? (
                  <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                    <Wallet className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </span>
                  </div>
                ) : (
                  <Button
                    onClick={handleConnectWallet}
                    disabled={walletLoading}
                    variant="outline"
                    size="sm"
                  >
                    <Wallet className="w-4 h-4 mr-2" />
                    {walletLoading ? "Connecting..." : "Connect Wallet"}
                  </Button>
                )}
              </div>

              {/* User Menu */}
              <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
                <span className="text-sm text-gray-700">{user?.name || user?.email}</span>
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="sm"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {walletError && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
              {walletError.message}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GasFeeTracker
                alertThreshold={gasAlert?.thresholdGwei}
                onAlertTriggered={handleGasAlert}
              />
              <VolumeChart />
            </div>

            {isConnected && address && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Your Wallet Activity
                </h2>
                <TransactionTracker walletAddress={address} />
              </div>
            )}

            {!isConnected && (
              <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg text-center">
                <p className="text-blue-900 mb-4">
                  Connect your wallet to view your transaction history
                </p>
                <Button onClick={handleConnectWallet} disabled={walletLoading}>
                  <Wallet className="w-4 h-4 mr-2" />
                  Connect Wallet
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  All Transactions
                </h2>
                <TransactionTracker />
              </div>

              {isConnected && address && (
                <div className="mt-8 pt-8 border-t">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Your Transactions
                  </h2>
                  <TransactionTracker walletAddress={address} />
                </div>
              )}
            </div>
          </TabsContent>

          {/* Automation Tab */}
          <TabsContent value="automation">
            <AutomationRules />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <SettingsPanel />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">About</h3>
              <p className="text-sm text-gray-600">
                Incentiv Hub is a real-time gas tracker and automation tool for the Incentiv blockchain.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Resources</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>
                  <a
                    href="https://explorer.incentiv.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600"
                  >
                    Incentiv Explorer
                  </a>
                </li>
                <li>
                  <a
                    href="https://docs.incentiv.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600"
                  >
                    Documentation
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Status</h3>
              <p className="text-sm text-green-600 font-medium">✓ All systems operational</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>&copy; 2026 Incentiv Hub. Built for the Incentiv community.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
