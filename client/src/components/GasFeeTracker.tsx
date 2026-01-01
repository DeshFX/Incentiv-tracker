import { useGasPrice } from "@/hooks/useGasPrice";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

interface GasFeeTrackerProps {
  alertThreshold?: number;
  onAlertTriggered?: (currentGas: number, threshold: number) => void;
}

export function GasFeeTracker({ alertThreshold, onAlertTriggered }: GasFeeTrackerProps) {
  const { gasPrice, isLoading, error } = useGasPrice(12000); // Update every 12 seconds
  const [previousGas, setPreviousGas] = useState<number | null>(null);
  const [trend, setTrend] = useState<"up" | "down" | "stable">("stable");
  const [alertTriggered, setAlertTriggered] = useState(false);

  useEffect(() => {
    if (!gasPrice) return;

    // Determine trend
    if (previousGas === null) {
      setTrend("stable");
    } else if (gasPrice.gwei > previousGas * 1.02) {
      setTrend("up");
    } else if (gasPrice.gwei < previousGas * 0.98) {
      setTrend("down");
    } else {
      setTrend("stable");
    }

    // Check if alert threshold is breached
    if (
      alertThreshold &&
      gasPrice.gwei < alertThreshold &&
      !alertTriggered
    ) {
      setAlertTriggered(true);
      onAlertTriggered?.(gasPrice.gwei, alertThreshold);
    } else if (alertThreshold && gasPrice.gwei >= alertThreshold) {
      setAlertTriggered(false);
    }

    setPreviousGas(gasPrice.gwei);
  }, [gasPrice, alertThreshold, alertTriggered, onAlertTriggered]);

  const getTrendColor = () => {
    if (trend === "up") return "text-red-500";
    if (trend === "down") return "text-green-500";
    return "text-gray-500";
  };

  const getTrendIcon = () => {
    if (trend === "up") return <TrendingUp className="w-4 h-4" />;
    if (trend === "down") return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Gas Fee Tracker</span>
          {isLoading && <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />}
        </CardTitle>
        <CardDescription>Real-time gas price on Incentiv Chain</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">{error.message}</span>
          </div>
        )}

        {gasPrice && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-blue-900">
                  {gasPrice.gwei.toFixed(2)}
                </span>
                <span className="text-lg text-blue-700">Gwei</span>
                <div className={`ml-auto flex items-center gap-1 ${getTrendColor()}`}>
                  {getTrendIcon()}
                  <span className="text-sm font-medium">
                    {trend === "up" && "↑ Increasing"}
                    {trend === "down" && "↓ Decreasing"}
                    {trend === "stable" && "→ Stable"}
                  </span>
                </div>
              </div>
              <p className="text-xs text-blue-600 mt-2">
                Last updated: {gasPrice.timestamp.toLocaleTimeString()}
              </p>
            </div>

            {alertThreshold && (
              <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-amber-900">Alert Threshold</p>
                  <p className="text-xs text-amber-700">{alertThreshold.toFixed(2)} Gwei</p>
                </div>
                <div className={`text-sm font-bold ${gasPrice.gwei < alertThreshold ? "text-green-600" : "text-gray-600"}`}>
                  {gasPrice.gwei < alertThreshold ? "✓ Below" : "Above"}
                </div>
              </div>
            )}

            {alertTriggered && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-medium">Gas price is below your alert threshold!</span>
              </div>
            )}
          </div>
        )}

        {isLoading && !gasPrice && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-sm text-gray-600">Loading gas price...</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
