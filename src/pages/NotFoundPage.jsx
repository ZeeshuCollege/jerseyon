import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="bg-[#FFFFFF] min-h-[calc(100dvh-64px)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#6B7280]">
          404
        </span>
        <h1 className="text-3xl font-extrabold text-[#111111]">Page Not Found</h1>
        <p className="text-sm text-[#6B7280]">
          The page you requested does not exist on JERSEYON.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-2.5 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold rounded-full"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
