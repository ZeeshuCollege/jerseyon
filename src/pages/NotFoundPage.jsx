import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="bg-[#F6F6F3] min-h-[calc(100dvh-68px)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#DCDFE5] rounded-[6px] p-8 text-center space-y-4">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#0047FF]">
          ERROR 404
        </span>
        <h1 className="font-display text-5xl font-bold uppercase tracking-tight text-[#0A0C10]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#555B66]">
          The route you requested does not exist on Jerseyon.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-3 bg-[#0047FF] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-[4px]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
