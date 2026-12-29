export function HeroCareerIllustration() {
  return (
    <svg
      viewBox="0 0 520 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto max-w-lg mx-auto"
      role="img"
      aria-label="Illustration of a student workspace tracking internship applications and interviews"
    >
      <rect x="24" y="28" width="472" height="364" rx="28" className="fill-blue-50 dark:fill-slate-800/80" />
      <circle cx="430" cy="84" r="36" className="fill-cyan-100 dark:fill-cyan-950/60" />
      <circle cx="92" cy="336" r="44" className="fill-indigo-100 dark:fill-indigo-950/60" />

      {/* Main Dashboard Card */}
      <rect
        x="68"
        y="76"
        width="340"
        height="244"
        rx="20"
        className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700"
        strokeWidth="2"
      />
      <rect x="92" y="102" width="124" height="14" rx="7" fill="#2563EB" />
      <rect x="92" y="126" width="190" height="10" rx="5" className="fill-slate-200 dark:fill-slate-700" />

      {/* Progress Row 1 */}
      <rect x="92" y="158" width="292" height="46" rx="12" className="fill-slate-50 dark:fill-slate-800" />
      <circle cx="118" cy="181" r="12" fill="#2563EB" />
      <path d="M113 181L117 185L124 177" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="142" y="172" width="118" height="8" rx="4" className="fill-slate-700 dark:fill-slate-200" />
      <rect x="142" y="186" width="76" height="6" rx="3" className="fill-slate-400 dark:fill-slate-500" />
      <rect x="304" y="171" width="64" height="20" rx="10" fill="#DCFCE7" />
      <text x="336" y="184" textAnchor="middle" fill="#166534" fontSize="9" fontWeight="700">
        Shortlisted
      </text>

      {/* Progress Row 2 */}
      <rect x="92" y="216" width="292" height="46" rx="12" className="fill-slate-50 dark:fill-slate-800" />
      <circle cx="118" cy="239" r="12" fill="#4F46E5" />
      <rect x="114" y="235" width="8" height="8" rx="2" fill="#FFFFFF" />
      <rect x="142" y="230" width="132" height="8" rx="4" className="fill-slate-700 dark:fill-slate-200" />
      <rect x="142" y="244" width="90" height="6" rx="3" className="fill-slate-400 dark:fill-slate-500" />
      <rect x="304" y="229" width="64" height="20" rx="10" fill="#E0F2FE" />
      <text x="336" y="242" textAnchor="middle" fill="#0369A1" fontSize="9" fontWeight="700">
        Interview
      </text>

      {/* Floating Resume Badge */}
      <rect
        x="332"
        y="224"
        width="148"
        height="112"
        rx="18"
        className="fill-white dark:fill-slate-900 stroke-blue-200 dark:stroke-blue-800"
        strokeWidth="2"
      />
      <rect x="352" y="244" width="32" height="32" rx="10" fill="#DBEAFE" />
      <path d="M362 254H374M362 260H374M362 266H369" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="394" y="248" width="64" height="8" rx="4" className="fill-slate-800 dark:fill-slate-200" />
      <rect x="394" y="262" width="46" height="6" rx="3" className="fill-slate-400" />
      <rect x="352" y="290" width="108" height="10" rx="5" className="fill-slate-100 dark:fill-slate-800" />
      <rect x="352" y="290" width="92" height="10" rx="5" fill="#06B6D4" />
      <text x="352" y="320" fill="#16A34A" fontSize="10" fontWeight="700">
        Skill Alignment: 92%
      </text>

      {/* Bottom Metric Pill */}
      <rect x="92" y="276" width="198" height="26" rx="13" fill="#0F172A" />
      <circle cx="110" cy="289" r="5" fill="#06B6D4" />
      <text x="124" y="293" fill="#FFFFFF" fontSize="10" fontWeight="600">
        GridFS Verified Resume Ready
      </text>
    </svg>
  );
}

export function EmptyBoxIllustration() {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-36 h-28 mx-auto"
      aria-hidden="true"
    >
      <rect x="24" y="28" width="132" height="90" rx="18" className="fill-blue-50 dark:fill-slate-800" />
      <rect
        x="48"
        y="46"
        width="84"
        height="54"
        rx="12"
        className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="2"
      />
      <circle cx="90" cy="72" r="14" className="fill-blue-100 dark:fill-blue-950" />
      <path d="M84 72H96M90 66V78" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
