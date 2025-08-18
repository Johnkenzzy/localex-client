export default function BackgroundMain({ children }) {
  return (
    <main
      className="flex-1 overflow-y-auto relative p-6"
      style={{
        background: `
          var(--color-bg),
          radial-gradient(at 20% 20%, rgba(255,110,199,0.25) 0px, transparent 40%),
          radial-gradient(at 80% 30%, rgba(255,166,0,0.20) 0px, transparent 40%),
          radial-gradient(at 50% 80%, rgba(0,191,255,0.20) 0px, transparent 45%)
        `,
        backgroundBlendMode: "screen",
        backgroundAttachment: "fixed",
        backgroundSize: "cover",
      }}
    >
      {/* subtle grid overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M40 0H0V40"
              className="stroke-current text-gray-500"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {/* your content */}
      <div className="relative z-10">{children}</div>
    </main>
  );
}
