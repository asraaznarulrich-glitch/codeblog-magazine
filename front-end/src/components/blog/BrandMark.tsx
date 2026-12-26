export function BlogMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <img
      src="/brand-mark.png"
      alt=""
      width={256}
      height={256}
      decoding="async"
      aria-hidden="true"
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
