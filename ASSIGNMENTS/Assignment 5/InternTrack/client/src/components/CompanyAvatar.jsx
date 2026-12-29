export function CompanyAvatar({ company, name = 'Company', size = 'md' }) {
  const initials =
    company?.logoInitials ||
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  const bg = company?.logoColor || '#2563EB';
  const sizeClass =
    size === 'lg'
      ? 'w-14 h-14 text-lg rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 text-xs rounded-xl'
      : 'w-11 h-11 text-sm rounded-xl';

  return (
    <div
      className={`${sizeClass} shrink-0 font-heading font-extrabold text-white flex items-center justify-center shadow-sm`}
      style={{ backgroundColor: bg }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
