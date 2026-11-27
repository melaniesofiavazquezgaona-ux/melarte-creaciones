function LogoFourPointStar({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 0C17.8 11.2 20.8 14.2 32 16C20.8 17.8 17.8 20.8 16 32C14.2 20.8 11.2 17.8 0 16C11.2 14.2 14.2 11.2 16 0Z" />
    </svg>
  );
}

export function CraftBackdropDoodles({
  variant = 'hero',
}: {
  variant?: 'hero' | 'catalog' | 'wholesale' | 'footer';
}) {
  if (variant === 'footer') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-36 text-[#D2B0F4]/45"
        >
          <path
            fill="currentColor"
            d="M0,120 C240,35 480,190 760,110 C1040,30 1240,165 1440,85 L1440,220 L0,220 Z"
          />
        </svg>

        <LogoFourPointStar className="hidden sm:block absolute top-8 left-12 w-7 h-7 text-[#8C56C4]/45 animate-melarte-float" />
        <LogoFourPointStar className="hidden md:block absolute bottom-10 left-1/3 w-5 h-5 text-[#FAF5FF]/85 animate-melarte-float-delayed" />
        <LogoFourPointStar className="absolute top-12 right-10 w-8 h-8 text-[#FAF5FF]/80 animate-melarte-float-delayed" />
        <LogoFourPointStar className="hidden sm:block absolute bottom-12 right-1/4 w-4 h-4 text-[#5D2A8E]/40" />
      </div>
    );
  }

  if (variant === 'wholesale') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {/* Flowing multi-shade lilac waves across dark plum backdrop */}
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 w-full h-72 text-[#6B379E]/35"
        >
          <path
            fill="currentColor"
            d="M0,90 C280,190 520,10 860,100 C1140,175 1290,50 1440,120 L1440,0 L0,0 Z"
          />
        </svg>
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-80 text-[#582887]/35"
        >
          <path
            fill="currentColor"
            d="M0,250 C260,150 560,330 880,220 C1140,130 1300,260 1440,180 L1440,360 L0,360 Z"
          />
        </svg>

        {/* 4-point MelArte logo stars in glowing light lilacs */}
        <LogoFourPointStar className="absolute top-12 left-[6%] w-7 h-7 text-[#E9D7FC]/45 animate-melarte-float" />
        <LogoFourPointStar className="hidden sm:block absolute top-28 right-[8%] w-9 h-9 text-[#CFA8F5]/40 animate-melarte-float-delayed" />
        <LogoFourPointStar className="hidden md:block absolute top-[48%] left-[4%] w-5 h-5 text-[#FAF5FF]/45" />
        <LogoFourPointStar className="absolute bottom-24 right-[6%] w-6 h-6 text-[#E9D7FC]/40 animate-melarte-float" />
        <LogoFourPointStar className="hidden lg:block absolute bottom-16 left-[18%] w-4 h-4 text-[#B78AE6]/50" />

        {/* Top-left paintbrush stroke & palette outline */}
        <svg
          viewBox="0 0 180 180"
          fill="none"
          className="absolute -top-4 -left-4 w-44 h-44 text-[#D2B0F4]/20 animate-melarte-float"
        >
          <path
            d="M35 125c-16-24-8-58 18-76 28-20 68-14 88 12 16 20 12 46-8 56-15 7-26-2-36 7-11 10-10 30-28 33-16 3-26-14-34-32z"
            stroke="currentColor"
            strokeWidth="2.4"
          />
          <circle cx="62" cy="70" r="6" fill="currentColor" />
          <circle cx="88" cy="56" r="5.5" fill="currentColor" />
          <circle cx="114" cy="68" r="6" fill="currentColor" />
          <circle cx="116" cy="96" r="7" stroke="currentColor" strokeWidth="2.4" />
        </svg>

        {/* Bottom-right craft scissors & ribbon */}
        <svg
          viewBox="0 0 160 160"
          fill="none"
          className="absolute bottom-6 right-4 w-36 h-36 text-[#D9BDF6]/18 animate-melarte-float-delayed"
        >
          <path
            d="M28 118c26-18 52-40 94-76"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
          <circle cx="48" cy="48" r="13" stroke="currentColor" strokeWidth="2.3" />
          <circle cx="48" cy="84" r="13" stroke="currentColor" strokeWidth="2.3" />
          <path
            d="M59 54l58 34M59 78l58-34"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'catalog') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {/* Layered organic lilac & lavender wave bands */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute top-10 left-0 w-full h-96 text-[#E4CEF9]/65"
        >
          <path
            fill="currentColor"
            d="M0,120 C240,20 480,220 790,120 C1090,25 1290,190 1440,95 L1440,290 C1230,360 1010,200 740,295 C440,395 210,235 0,320 Z"
          />
        </svg>
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-64 text-[#D7B6F5]/40"
        >
          <path
            fill="currentColor"
            d="M0,190 C320,85 590,280 940,150 C1190,60 1330,180 1440,120 L1440,320 L0,320 Z"
          />
        </svg>

        {/* Scattered 4-point MelArte logo stars in contrasting lilac shades */}
        <LogoFourPointStar className="absolute top-12 right-[7%] w-8 h-8 text-[#8B52C6]/45 animate-melarte-float" />
        <LogoFourPointStar className="hidden sm:block absolute top-44 left-[4%] w-6 h-6 text-[#69329F]/40 animate-melarte-float-delayed" />
        <LogoFourPointStar className="hidden md:block absolute top-[55%] right-[3%] w-9 h-9 text-[#FAF5FF]/90 animate-melarte-float-delayed" />
        <LogoFourPointStar className="hidden sm:block absolute bottom-20 left-[10%] w-7 h-7 text-[#9C6CD0]/45 animate-melarte-float" />
        <LogoFourPointStar className="absolute bottom-14 right-[14%] w-5 h-5 text-[#4B1D74]/35" />

        {/* Left paint swirl & brush stroke */}
        <svg
          viewBox="0 0 220 220"
          fill="none"
          className="hidden sm:block absolute top-14 -left-10 w-52 h-52 text-[#8C56C4]/25 animate-melarte-float"
        >
          <path
            d="M28 84c36-38 92-44 134-12 34 26 26 74-12 88-30 11-56-10-80 6-18 12-22 32-44 26"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.35"
          />
          <circle cx="152" cy="46" r="7" fill="currentColor" opacity="0.55" />
          <circle cx="174" cy="64" r="4" fill="currentColor" opacity="0.55" />
        </svg>

        {/* Right thread spool & heart charm */}
        <svg
          viewBox="0 0 200 200"
          fill="none"
          className="hidden sm:block absolute bottom-10 -right-6 w-48 h-48 text-[#5E288A]/22 animate-melarte-float-delayed"
        >
          <rect
            x="84"
            y="42"
            width="44"
            height="64"
            rx="6"
            stroke="currentColor"
            strokeWidth="2.4"
          />
          <path
            d="M76 42h60M76 106h60M84 56h44M84 68h44M84 80h44M84 92h44"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M106 106c0 24-28 24-34 46-4 16 14 26 28 16"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M148 136c0-6 5-10 10-10 4 0 7 2 9 5 2-3 5-5 9-5 5 0 10 4 10 10 0 10-19 22-19 22s-19-12-19-22z"
            stroke="currentColor"
            strokeWidth="2.2"
          />
        </svg>
      </div>
    );
  }

  /* Hero: Wavy retro-lilac bands + 4-point MelArte logo stars + craft doodles */
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {/* Sweeping organic wavy lilac curves (light, medium, and rich lavender) */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute -top-6 left-0 w-full h-72 sm:h-96 text-[#D2B0F4]/55"
      >
        <path
          fill="currentColor"
          d="M0,180 C250,40 490,260 800,140 C1060,40 1260,210 1440,110 L1440,0 L0,0 Z"
        />
      </svg>
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="absolute bottom-8 left-0 w-full h-60 sm:h-72 text-[#DEC4FA]/70"
      >
        <path
          fill="currentColor"
          d="M0,140 C260,255 540,40 850,150 C1110,245 1290,85 1440,170 L1440,360 L0,360 Z"
        />
      </svg>
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        className="absolute top-1/3 left-0 w-full h-44 text-[#C295EC]/25"
      >
        <path
          fill="currentColor"
          d="M0,95 C340,210 640,-20 980,105 C1200,185 1340,65 1440,120 L1440,245 C1210,165 980,270 670,190 C360,110 180,225 0,165 Z"
        />
      </svg>

      {/* Signature 4-point logo stars in mixed lilac & cream shades */}
      <LogoFourPointStar className="absolute top-14 left-[18%] w-7 h-7 sm:w-9 sm:h-9 text-[#FAF5FF]/90 animate-melarte-float" />
      <LogoFourPointStar className="absolute top-28 right-[16%] w-8 h-8 sm:w-10 sm:h-10 text-[#8950C4]/55 animate-melarte-float-delayed" />
      <LogoFourPointStar className="hidden sm:block absolute top-[46%] left-[7%] w-6 h-6 text-[#5E288A]/45 animate-melarte-float-delayed" />
      <LogoFourPointStar className="hidden sm:block absolute top-[42%] right-[8%] w-7 h-7 text-[#FAF5FF]/85 animate-melarte-float" />
      <LogoFourPointStar className="absolute bottom-24 left-[23%] w-5 h-5 text-[#7242A6]/55" />
      <LogoFourPointStar className="absolute bottom-20 right-[22%] w-6 h-6 text-[#FAF5FF]/90" />

      {/* Top-left Artist Palette & Brush */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="absolute top-6 -left-8 sm:left-4 lg:left-10 w-36 h-36 sm:w-48 sm:h-48 text-[#5E288A]/30 animate-melarte-float"
      >
        <path
          d="M42 138c-22-30-10-72 24-95 36-24 86-16 110 16 20 26 14 58-10 70-18 9-32-2-44 9-14 12-12 36-35 40-20 4-32-18-45-40z"
          fill="#FAF5FF"
          fillOpacity="0.65"
          stroke="currentColor"
          strokeWidth="2.6"
        />
        <circle cx="72" cy="74" r="9" fill="#9E6ED4" fillOpacity="0.7" />
        <circle cx="106" cy="58" r="8" fill="#4B1D74" fillOpacity="0.5" />
        <circle cx="140" cy="72" r="9" fill="#C8AEE8" fillOpacity="0.9" />
        <circle cx="142" cy="108" r="10" fill="#FAF7FD" stroke="currentColor" strokeWidth="2.4" />
        <path
          d="M128 164l52-76"
          stroke="#4B1D74"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M178 86c5-9 14-14 20-12 2 7-2 17-10 21l-10-9z"
          fill="#7242A6"
          fillOpacity="0.65"
        />
      </svg>

      {/* Top-right Watercolor Paint Splashes & Resin Gem */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="absolute top-8 -right-8 sm:right-4 lg:right-12 w-36 h-36 sm:w-48 sm:h-48 text-[#5E288A]/30 animate-melarte-float-delayed"
      >
        <path
          d="M45 96c28-36 74-46 110-22 30 20 28 62-6 78-26 12-52-8-74 8"
          stroke="#FAF5FF"
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="76" cy="54" r="7" fill="#9E6ED4" fillOpacity="0.5" />
        <circle cx="164" cy="128" r="10" fill="#B888EB" fillOpacity="0.55" />
        <path
          d="M120 132l18-16h24l18 16-30 34-30-34z"
          fill="#FAF5FF"
          fillOpacity="0.75"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M120 132h60M138 116l12 50 12-50"
          stroke="currentColor"
          strokeWidth="1.8"
          opacity="0.7"
        />
      </svg>

      {/* Bottom-left Braided Bracelet / Heart Charm doodle */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="hidden md:block absolute bottom-12 left-10 w-40 h-40 text-[#5D2A8E]/28 animate-melarte-float-delayed"
      >
        <circle
          cx="82"
          cy="86"
          r="40"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeDasharray="6 6"
        />
        <circle
          cx="82"
          cy="86"
          r="28"
          stroke="#FAF5FF"
          strokeWidth="2.8"
        />
        <path
          d="M68 134c0-7 6-12 14-12 5 0 9 3 11 7 2-4 6-7 11-7 8 0 14 5 14 12 0 14-25 28-25 28s-25-14-25-28z"
          fill="#FAF5FF"
          fillOpacity="0.75"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </svg>

      {/* Bottom-right Polaroid & Paint Brushstroke */}
      <svg
        viewBox="0 0 190 190"
        fill="none"
        className="hidden md:block absolute bottom-14 right-10 w-40 h-40 text-[#5D2A8E]/28 animate-melarte-float"
      >
        <g transform="rotate(8 95 95)">
          <rect
            x="48"
            y="36"
            width="86"
            height="104"
            rx="10"
            fill="#FAF5FF"
            fillOpacity="0.88"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <rect
            x="60"
            y="48"
            width="62"
            height="62"
            rx="4"
            fill="#E5CEF9"
            fillOpacity="0.7"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M78 78c0-5 4-8 9-8 3 0 5 2 6 4 1-2 3-4 6-4 5 0 9 3 9 8 0 8-15 17-15 17s-15-9-15-17z"
            fill="#7242A6"
            fillOpacity="0.6"
          />
        </g>
        <path
          d="M34 150c28-14 66-14 106 4"
          stroke="#FAF5FF"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
    </div>
  );
}
