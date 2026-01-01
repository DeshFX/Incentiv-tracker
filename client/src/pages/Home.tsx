import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ArrowRight, Zap, BarChart3, Cpu, Shield } from "lucide-react";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-blue-400" />
          <span className="text-xl font-bold">Incentiv Hub</span>
        </div>
        {!isAuthenticated && (
          <a href={getLoginUrl()}>
            <Button variant="default">Sign In</Button>
          </a>
        )}
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          Real-Time Gas Tracking & Automation
        </h1>
        <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
          Monitor gas prices, track transactions, and automate trades on the Incentiv blockchain with precision and ease.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href={getLoginUrl()}>
            <Button size="lg" className="gap-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
          <Button size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800">
            Learn More
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="p-6 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 transition-colors">
            <Zap className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Real-Time Gas Tracking</h3>
            <p className="text-slate-400">
              Monitor gas prices on Incentiv with updates every 10-15 seconds. Never miss a low-gas opportunity.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 transition-colors">
            <BarChart3 className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Transaction Analytics</h3>
            <p className="text-slate-400">
              Track transactions and visualize volume trends with detailed charts and wallet-specific filtering.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 transition-colors">
            <Cpu className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Automation Rules</h3>
            <p className="text-slate-400">
              Set up automatic trading triggers based on gas price or volume thresholds. Execute trades with precision.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-6 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 transition-colors">
            <Shield className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Secure Wallet Integration</h3>
            <p className="text-slate-400">
              Connect MetaMask or WalletConnect securely. Your keys stay with you, always.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="p-6 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 transition-colors">
            <Zap className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Smart Notifications</h3>
            <p className="text-slate-400">
              Get instant alerts when gas prices drop below your threshold. Browser and in-app notifications.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="p-6 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 transition-colors">
            <BarChart3 className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Multi-Wallet Tracking</h3>
            <p className="text-slate-400">
              Monitor multiple wallets simultaneously and track their activity in real-time.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="p-8 rounded-lg bg-gradient-to-r from-blue-900 to-cyan-900 border border-blue-700">
          <h2 className="text-3xl font-bold mb-4">Ready to optimize your trading?</h2>
          <p className="text-slate-200 mb-6">
            Join the Incentiv community and start tracking gas prices and automating trades today.
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="gap-2">
              Sign In Now <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 py-8 px-6">
        <div className="max-w-6xl mx-auto text-center text-slate-400 text-sm">
          <p>&copy; 2026 Incentiv Hub. Built for the Incentiv blockchain community.</p>
        </div>
      </footer>
    </div>
  );
}
