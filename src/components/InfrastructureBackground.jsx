/**
 * Lightweight CSS + SVG smart-city mobility background layer.
 * Combines Midnight Navy, Electric Blue, and Teal radial illumination with
 * delicate cartographic grid lines, topographic contour arcs, and subtle
 * animated EV infrastructure nodes that stay non-intrusive behind cards.
 */
export default function InfrastructureBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Soft layered radial illumination */}
      <div
        className="bg-orb-primary absolute -top-[18%] -left-[10%] h-[58vw] max-h-[680px] w-[58vw] max-w-[680px] rounded-full blur-[95px]"
        style={{
          background:
            'radial-gradient(circle, rgba(22,119,255,0.14) 0%, rgba(16,28,53,0.06) 52%, transparent 75%)',
        }}
      />
      <div
        className="bg-orb-secondary absolute top-[14%] -right-[12%] h-[52vw] max-h-[620px] w-[52vw] max-w-[620px] rounded-full blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(22,184,166,0.13) 0%, rgba(22,119,255,0.05) 55%, transparent 76%)',
        }}
      />
      <div
        className="bg-orb-primary absolute -bottom-[22%] left-[24%] h-[48vw] max-h-[560px] w-[56vw] max-w-[720px] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(16,28,53,0.09) 0%, rgba(22,184,166,0.06) 45%, transparent 74%)',
        }}
      />

      {/* 2. Faint cartographic city-grid + topographic contours + mobility network */}
      <svg
        className="h-full w-full opacity-[0.82] dark:opacity-100"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="city-grid-pattern"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              className="stroke-[#101C35]/[0.045] dark:stroke-white/[0.045]"
              strokeWidth="0.75"
            />
            <circle
              cx="0"
              cy="0"
              r="1"
              className="fill-[#1677FF]/15 dark:fill-[#16B8A6]/20"
            />
          </pattern>

          <radialGradient id="grid-fade-mask" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="70%" stopColor="white" stopOpacity="0.6" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>

          <mask id="soft-grid-mask">
            <rect width="1440" height="900" fill="url(#grid-fade-mask)" />
          </mask>

          <filter id="soft-node-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Cartographic Grid */}
        <rect
          width="1440"
          height="900"
          fill="url(#city-grid-pattern)"
          mask="url(#soft-grid-mask)"
        />

        {/* Delicate Map-Inspired Topographic Contour Lines */}
        <g
          fill="none"
          className="stroke-[#101C35]/[0.055] dark:stroke-[#a8b8d6]/[0.065]"
          strokeWidth="1"
        >
          <path d="M-80 210 C 190 155, 420 260, 690 190 C 950 120, 1180 200, 1520 135" />
          <path d="M-60 275 C 230 220, 445 320, 725 250 C 985 185, 1210 265, 1510 205" />
          <path d="M-90 660 C 190 595, 460 715, 760 640 C 1030 570, 1245 660, 1520 595" />
          <path d="M-50 730 C 240 670, 490 785, 795 715 C 1060 650, 1265 735, 1510 680" />
          <ellipse
            cx="1180"
            cy="240"
            rx="240"
            ry="135"
            transform="rotate(-12 1180 240)"
            strokeDasharray="4 6"
          />
          <ellipse
            cx="1180"
            cy="240"
            rx="165"
            ry="90"
            transform="rotate(-12 1180 240)"
          />
          <ellipse
            cx="230"
            cy="720"
            rx="210"
            ry="120"
            transform="rotate(8 230 720)"
            strokeDasharray="4 6"
          />
        </g>

        {/* Smart-City Mobility Corridor Connections (Static Base) */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M 110 220 Q 340 165, 520 265 T 960 225 T 1310 315"
            className="stroke-[#1677FF]/[0.13] dark:stroke-[#1677FF]/[0.20]"
            strokeWidth="1.25"
          />
          <path
            d="M 180 650 Q 410 530, 660 590 T 1090 480 T 1355 560"
            className="stroke-[#16B8A6]/[0.14] dark:stroke-[#16B8A6]/[0.20]"
            strokeWidth="1.25"
          />
          <path
            d="M 290 120 Q 360 360, 520 490 T 860 760"
            className="stroke-[#101C35]/[0.08] dark:stroke-white/[0.09]"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <path
            d="M 960 225 Q 1015 360, 1090 480"
            className="stroke-[#1677FF]/[0.11] dark:stroke-[#16B8A6]/[0.18]"
            strokeWidth="1"
          />
          <path
            d="M 520 265 Q 585 430, 660 590"
            className="stroke-[#16B8A6]/[0.11] dark:stroke-[#1677FF]/[0.16]"
            strokeWidth="1"
          />

          {/* Subtle Animated Signal Pulses Along Primary Arterials */}
          <path
            d="M 110 220 Q 340 165, 520 265 T 960 225 T 1310 315"
            className="network-pulse-line stroke-[#1677FF]/40 dark:stroke-[#1677FF]/60"
            strokeWidth="1.8"
          />
          <path
            d="M 180 650 Q 410 530, 660 590 T 1090 480 T 1355 560"
            className="network-pulse-line-delayed stroke-[#16B8A6]/45 dark:stroke-[#16B8A6]/65"
            strokeWidth="1.8"
          />
        </g>

        {/* Delicate Glowing Mobility Nodes */}
        <g filter="url(#soft-node-glow)">
          {[
            { cx: 110, cy: 220, color: '#1677FF', delay: '0s' },
            { cx: 520, cy: 265, color: '#16B8A6', delay: '1.4s' },
            { cx: 960, cy: 225, color: '#1677FF', delay: '2.6s' },
            { cx: 1310, cy: 315, color: '#16B8A6', delay: '0.8s' },
            { cx: 660, cy: 590, color: '#1677FF', delay: '2.1s' },
            { cx: 1090, cy: 480, color: '#16B8A6', delay: '3.2s' },
          ].map((node) => (
            <g key={`${node.cx}-${node.cy}`}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="8"
                fill={node.color}
                fillOpacity="0.22"
                className="network-node-halo"
                style={{ animationDelay: node.delay }}
              />
              <circle
                cx={node.cx}
                cy={node.cy}
                r="2.4"
                fill={node.color}
                fillOpacity="0.72"
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
