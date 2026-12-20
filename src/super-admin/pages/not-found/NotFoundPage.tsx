import { Link } from "react-router-dom";
import { Button } from "@/shared/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-extrabold text-indigo-600 dark:text-indigo-400">
        404
      </p>
      <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-slate-50">
        Page not found
      </h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="mt-8">
        <Button>← Back to Home</Button>
      </Link>
    </div>
  );
}
