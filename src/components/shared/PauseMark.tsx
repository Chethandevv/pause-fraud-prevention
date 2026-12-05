export function PauseMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="17" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="11" width="5" height="18" rx="2" fill="currentColor" />
      <rect x="22" y="11" width="5" height="18" rx="2" fill="currentColor" />
    </svg>
  )
}
