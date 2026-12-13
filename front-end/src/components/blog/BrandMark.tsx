export function BlogMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="8" className="fill-primary" />
      <path
        d="M8.5 12C8.5 10.8954 9.39543 10 10.5 10H18C19.1046 10 20 10.8954 20 12V29.5C20 28.3954 19.1046 27.5 18 27.5H10.5C9.39543 27.5 8.5 26.6046 8.5 25.5V12Z"
        fill="#FFFFFF"
      />
      <path
        d="M31.5 12C31.5 10.8954 30.6046 10 29.5 10H22C20.8954 10 20 10.8954 20 12V29.5C20 28.3954 20.8954 27.5 22 27.5H29.5C30.6046 27.5 31.5 26.6046 31.5 25.5V12Z"
        fill="#EFF6FF"
      />
      <path
        d="M15.25 15.75L12 19L15.25 22.25"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.75 15.75L28 19L24.75 22.25"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
