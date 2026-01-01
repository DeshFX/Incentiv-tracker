import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function AutomationRules() {
  const [ruleName, setRuleName] = useState("");
  const [triggerType, setTriggerType] = useState("gas_price");
  const [triggerValue, setTriggerValue] = useState("");
  const [contractAddress, setContractAddress] = useState("");
  const [functionSignature, setFunctionSignature] = useState("");
  const [parameters, setParameters] = useState("");

  // Queries
  const { data: rules } = trpc.automationRules.list.useQuery();

  // Mutations
  const createRuleMutation = trpc.automationRules.create.useMutation({
    onSuccess: () => {
      toast.success("Automation rule created");
      setRuleName("");
      setTriggerType("gas_price");
      setTriggerValue("");
      setContractAddress("");
      setFunctionSignature("");
      setParameters("");
    },
    onError: (error) => {
      toast.error(`Failed to create rule: ${error.message}`);
    },
  });

  const updateRuleMutation = trpc.automationRules.update.useMutation({
    onSuccess: () => {
      toast.success("Rule updated");
    },
    onError: (error) => {
      toast.error(`Failed to update rule: ${error.message}`);
    },
  });

  const deleteRuleMutation = trpc.automationRules.delete.useMutation({
    onSuccess: () => {
      toast.success("Rule deleted");
    },
    onError: (error) => {
      toast.error(`Failed to delete rule: ${error.message}`);
    },
  });

  const handleCreateRule = () => {
    if (!ruleName.trim()) {
      toast.error("Please enter a rule name");
      return;
    }
    if (!triggerValue || parseFloat(triggerValue) <= 0) {
      toast.error("Please enter a valid trigger value");
      return;
    }
    if (!contractAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error("Please enter a valid contract address");
      return;
    }
    if (!functionSignature.trim()) {
      toast.error("Please enter a function signature");
      return;
    }

    createRuleMutation.mutate({
      ruleName,
      triggerType,
      triggerValue: parseInt(triggerValue),
      targetContractAddress: contractAddress,
      functionSignature,
      parameters: parameters || "{}",
    });
  };

  const handleToggleRule = (id: number, isActive: number) => {
    updateRuleMutation.mutate({
      id,
      isActive: isActive === 1 ? 0 : 1,
    });
  };

  const handleDeleteRule = (id: number) => {
    if (confirm("Are you sure you want to delete this rule?")) {
      deleteRuleMutation.mutate({ id });
    }
  };

  return (
    <div className="space-y-6">
      {/* Create New Rule */}
      <Card>
        <CardHeader>
          <CardTitle>Create Automation Rule</CardTitle>
          <CardDescription>
            Set up automatic trading triggers based on gas price or volume
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rule-name">Rule Name</Label>
              <Input
                id="rule-name"
                placeholder="e.g., Low Gas Swap"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="trigger-type">Trigger Type</Label>
              <Select value={triggerType} onValueChange={setTriggerType}>
                <SelectTrigger id="trigger-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gas_price">Gas Price (Gwei)</SelectItem>
                  <SelectItem value="volume">Transaction Volume</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="trigger-value">
                Trigger Value {triggerType === "gas_price" ? "(Gwei)" : ""}
              </Label>
              <Input
                id="trigger-value"
                type="number"
                placeholder="e.g., 50"
                value={triggerValue}
                onChange={(e) => setTriggerValue(e.target.value)}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contract-address">Contract Address</Label>
              <Input
                id="contract-address"
                placeholder="0x..."
                value={contractAddress}
                onChange={(e) => setContractAddress(e.target.value)}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="function-sig">Function Signature</Label>
              <Input
                id="function-sig"
                placeholder="e.g., swap(address,uint256)"
                value={functionSignature}
                onChange={(e) => setFunctionSignature(e.target.value)}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="parameters">Parameters (JSON)</Label>
              <Input
                id="parameters"
                placeholder='{"param1": "value1"}'
                value={parameters}
                onChange={(e) => setParameters(e.target.value)}
              />
              <p className="text-xs text-gray-600">
                Leave empty for no parameters
              </p>
            </div>
          </div>

          <Button
            onClick={handleCreateRule}
            disabled={createRuleMutation.isPending}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            {createRuleMutation.isPending ? "Creating..." : "Create Rule"}
          </Button>
        </CardContent>
      </Card>

      {/* Rules List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Rules</CardTitle>
          <CardDescription>Manage your automation rules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!rules || rules.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-gray-600">
              <p className="text-sm">No automation rules created yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{rule.ruleName}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Trigger: {rule.triggerType === "gas_price" ? "Gas Price" : "Volume"}{" "}
                        &lt; {rule.triggerValue}
                        {rule.triggerType === "gas_price" ? " Gwei" : ""}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleRule(rule.id, rule.isActive)}
                      disabled={updateRuleMutation.isPending}
                    >
                      {rule.isActive === 1 ? (
                        <ToggleRight className="w-5 h-5 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-gray-400" />
                      )}
                    </Button>
                  </div>

                  <div className="text-xs text-gray-600 space-y-1 mb-3">
                    <p>Contract: {rule.targetContractAddress}</p>
                    <p>Function: {rule.functionSignature}</p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteRule(rule.id)}
                    disabled={deleteRuleMutation.isPending}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Box */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <p className="font-medium mb-1">Note:</p>
          <p>
            Automation rules are stored in your account but execution requires
            a separate backend service. This feature is currently in beta.
          </p>
        </div>
      </div>
    </div>
  );
}
