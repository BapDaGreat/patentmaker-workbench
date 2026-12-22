export function Mark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="6" fill="#1B2430" stroke="#3A4656" />
      <path d="M9 8h10l4 4v12H9V8Z" stroke="#F4F5F7" strokeWidth="1.4" />
      <path d="M19 8v4h4" stroke="#F4F5F7" strokeWidth="1.4" />
      <path d="M12 17h8M12 20.5h6" stroke="#8FB4D9" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
