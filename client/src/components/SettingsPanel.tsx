import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function SettingsPanel() {
  const [gasThreshold, setGasThreshold] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletLabel, setWalletLabel] = useState("");

  // Queries
  const { data: currentAlert } = trpc.gasAlert.get.useQuery();
  const { data: trackedWallets } = trpc.trackedWallets.list.useQuery();

  // Mutations
  const setGasAlertMutation = trpc.gasAlert.set.useMutation({
    onSuccess: () => {
      toast.success("Gas alert threshold updated");
      setGasThreshold("");
    },
    onError: (error) => {
      toast.error(`Failed to update gas alert: ${error.message}`);
    },
  });

  const addWalletMutation = trpc.trackedWallets.add.useMutation({
    onSuccess: () => {
      toast.success("Wallet added successfully");
      setWalletAddress("");
      setWalletLabel("");
    },
    onError: (error) => {
      toast.error(`Failed to add wallet: ${error.message}`);
    },
  });

  const removeWalletMutation = trpc.trackedWallets.remove.useMutation({
    onSuccess: () => {
      toast.success("Wallet removed");
    },
    onError: (error) => {
      toast.error(`Failed to remove wallet: ${error.message}`);
    },
  });

  const handleSetGasAlert = () => {
    const threshold = parseFloat(gasThreshold);
    if (isNaN(threshold) || threshold <= 0) {
      toast.error("Please enter a valid gas price in Gwei");
      return;
    }
    setGasAlertMutation.mutate({ thresholdGwei: Math.round(threshold) });
  };

  const handleAddWallet = () => {
    if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error("Please enter a valid Ethereum address");
      return;
    }
    addWalletMutation.mutate({
      walletAddress,
      label: walletLabel || undefined,
    });
  };

  const handleRemoveWallet = (id: number) => {
    removeWalletMutation.mutate({ id });
  };

  return (
    <div className="space-y-6">
      {/* Gas Alert Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Gas Alert Settings</CardTitle>
          <CardDescription>Set threshold for gas price notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentAlert && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                Current threshold: <span className="font-bold">{currentAlert.thresholdGwei} Gwei</span>
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="gas-threshold">Gas Price Threshold (Gwei)</Label>
            <div className="flex gap-2">
              <Input
                id="gas-threshold"
                type="number"
                placeholder="e.g., 50"
                value={gasThreshold}
                onChange={(e) => setGasThreshold(e.target.value)}
                min="0"
                step="1"
              />
              <Button
                onClick={handleSetGasAlert}
                disabled={setGasAlertMutation.isPending}
              >
                {setGasAlertMutation.isPending ? "Saving..." : "Set Alert"}
              </Button>
            </div>
            <p className="text-xs text-gray-600">
              You'll receive a notification when gas price drops below this threshold
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tracked Wallets */}
      <Card>
        <CardHeader>
          <CardTitle>Tracked Wallets</CardTitle>
          <CardDescription>Monitor transactions from specific wallets</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wallet-address">Wallet Address</Label>
            <Input
              id="wallet-address"
              placeholder="0x..."
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-label">Label (Optional)</Label>
            <Input
              id="wallet-label"
              placeholder="e.g., My Trading Wallet"
              value={walletLabel}
              onChange={(e) => setWalletLabel(e.target.value)}
            />
          </div>

          <Button
            onClick={handleAddWallet}
            disabled={addWalletMutation.isPending}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            {addWalletMutation.isPending ? "Adding..." : "Add Wallet"}
          </Button>

          {trackedWallets && trackedWallets.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">Your Tracked Wallets:</p>
              <div className="space-y-2">
                {trackedWallets.map((wallet) => (
                  <div
                    key={wallet.id}
                    className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      {wallet.label && (
                        <p className="text-sm font-medium text-gray-900">{wallet.label}</p>
                      )}
                      <p className="text-xs text-gray-600 truncate">{wallet.walletAddress}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveWallet(wallet.id)}
                      disabled={removeWalletMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {trackedWallets && trackedWallets.length === 0 && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">No wallets tracked yet</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
