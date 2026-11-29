import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="bg-[#FAFAFA] min-h-[calc(100dvh-64px)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E5E7EB] rounded-[6px] p-8 text-center space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#0F5246]">
          404
        </span>
        <h1 className="font-display text-5xl font-bold uppercase tracking-tight text-[#111827]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#6B7280]">
          The page you requested does not exist on Jerseyon.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-[#0F5246] hover:bg-[#0B3E35] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
