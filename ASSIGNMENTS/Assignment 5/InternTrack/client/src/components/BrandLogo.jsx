export function BrandLogo({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 shadow-sm rounded-xl"
      >
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <path
          d="M18 44V26C18 22.6863 20.6863 20 24 20H40C43.3137 20 46 22.6863 46 26V44"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M26 20V17C26 15.3431 27.3431 14 29 14H35C36.6569 14 38 15.3431 38 17V20"
          stroke="#06B6D4"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M24 34L30 40L41 28"
          stroke="#06B6D4"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="font-heading text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            Intern<span className="text-blue-600 dark:text-cyan-400">Track</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Campus Career Portal
          </span>
        </span>
      )}
    </span>
  );
}
