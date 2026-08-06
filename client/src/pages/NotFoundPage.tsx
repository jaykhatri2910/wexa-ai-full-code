import { Link } from "react-router-dom";
import { Home, Network } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-slide-up">
      <div className="relative">
        <div className="text-[120px] font-black text-bg-tertiary select-none leading-none">
          404
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Network className="w-8 h-8 text-accent-lighter" />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <h1 className="text-xl font-bold text-text-primary">Page not found</h1>
        <p className="text-text-muted text-sm max-w-sm">
          This node doesn't exist in the graph. Let's get you back to the
          network.
        </p>
      </div>
      <Link to="/" className="btn-primary">
        <Home className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
