export default function GrainLogo({ size = 100 }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 0 12px' }}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAD860" />
            <stop offset="100%" stopColor="#C4760C" />
          </linearGradient>
          <linearGradient id="gc2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0C040" />
            <stop offset="100%" stopColor="#A06010" />
          </linearGradient>
          <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8CC840" />
            <stop offset="100%" stopColor="#4A7E18" />
          </linearGradient>
        </defs>

        {/* Circular badge background */}
        <circle cx="50" cy="50" r="47" fill="#FEF5E4" />
        <circle cx="50" cy="50" r="47" fill="none" stroke="#E8BE50" strokeWidth="1.5" />

        {/* Main stem */}
        <line x1="50" y1="85" x2="50" y2="38" stroke="url(#gs)" strokeWidth="3" strokeLinecap="round" />
        {/* Left branch */}
        <path d="M50 56 C44 49 34 43 20 34" stroke="url(#gs)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        {/* Right branch */}
        <path d="M50 56 C56 49 66 43 80 34" stroke="url(#gs)" strokeWidth="2.2" strokeLinecap="round" fill="none" />

        {/* Leaves */}
        <path d="M50 70 C40 64 28 68 32 77 C36 86 48 83 50 76 Z" fill="#6AAC2C" />
        <path d="M50 73 C60 67 72 71 68 80 C64 89 52 86 50 79 Z" fill="#5A9820" />

        {/* Center grain cluster */}
        <ellipse cx="50" cy="29" rx="6" ry="11" fill="url(#gc)" />
        <g transform="rotate(-18 42 38)">
          <ellipse cx="42" cy="38" rx="5.5" ry="10" fill="url(#gc)" />
        </g>
        <g transform="rotate(18 58 38)">
          <ellipse cx="58" cy="38" rx="5.5" ry="10" fill="url(#gc)" />
        </g>

        {/* Left branch grains */}
        <g transform="rotate(-38 17 25)">
          <ellipse cx="17" cy="25" rx="5" ry="9" fill="url(#gc2)" />
        </g>
        <g transform="rotate(-48 11 35)">
          <ellipse cx="11" cy="35" rx="4.5" ry="8" fill="url(#gc2)" />
        </g>
        <g transform="rotate(-24 24 27)">
          <ellipse cx="24" cy="27" rx="4.5" ry="8" fill="url(#gc)" />
        </g>

        {/* Right branch grains */}
        <g transform="rotate(38 83 25)">
          <ellipse cx="83" cy="25" rx="5" ry="9" fill="url(#gc2)" />
        </g>
        <g transform="rotate(48 89 35)">
          <ellipse cx="89" cy="35" rx="4.5" ry="8" fill="url(#gc2)" />
        </g>
        <g transform="rotate(24 76 27)">
          <ellipse cx="76" cy="27" rx="4.5" ry="8" fill="url(#gc)" />
        </g>

        {/* Roots */}
        <path d="M46 85 C43 90 40 95 38 97" stroke="#4A7E18" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M50 85 L50 97" stroke="#4A7E18" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M54 85 C57 90 60 95 62 97" stroke="#4A7E18" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  )
}
