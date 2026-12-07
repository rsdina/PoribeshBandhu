import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language } from '../types';

interface HeroAnimatedVisualProps {
  lang: Language;
  tagline: string;
}

export const HeroAnimatedVisual: React.FC<HeroAnimatedVisualProps> = ({ lang, tagline }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="img"
      aria-label={
        lang === 'bn'
          ? 'অ্যানিমেটেড পরিবেশবন্ধু পাড়া বর্জ্য সংগ্রহ ও রিসাইক্লিং দৃশ্য'
          : 'Animated ParibeshBondhu neighborhood clean waste pickup and recycling scene'
      }
      className="h-full min-h-[320px] sm:min-h-[380px] lg:min-h-[450px] rounded-2xl overflow-hidden border border-[#253B2D]/10 shadow-sm relative bg-gradient-to-b from-[#EDF5E8] via-[#E1EFE0] to-[#DCEEDD]"
    >
      <svg
        viewBox="0 0 800 560"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
      >
        <defs>
          <linearGradient id="pbSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F9EE" />
            <stop offset="65%" stopColor="#E3F1E1" />
            <stop offset="100%" stopColor="#D3E8D4" />
          </linearGradient>
          <linearGradient id="pbSunGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5D37E" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#E7B85A" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="pbHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C3DFC6" />
            <stop offset="100%" stopColor="#A9D0AF" />
          </linearGradient>
          <linearGradient id="pbRoad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F4A39" />
            <stop offset="100%" stopColor="#223629" />
          </linearGradient>
        </defs>

        {/* Background Sky */}
        <rect width="800" height="560" fill="url(#pbSkyGrad)" />

        {/* Warm Sun & Breathing Halo */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: [1, 1.07, 1], opacity: [0.65, 0.9, 0.65] }
          }
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '645px 96px' }}
        >
          <circle cx="645" cy="96" r="68" fill="#E7B85A" fillOpacity="0.18" />
          <circle cx="645" cy="96" r="46" fill="#E7B85A" fillOpacity="0.28" />
        </motion.g>
        <circle cx="645" cy="96" r="30" fill="url(#pbSunGlow)" />

        {/* Drifting Clouds */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { x: [-18, 28, -18] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          opacity="0.88"
        >
          <rect x="92" y="64" width="112" height="28" rx="14" fill="#FFFFFF" />
          <circle cx="128" cy="64" r="18" fill="#FFFFFF" />
          <circle cx="158" cy="60" r="22" fill="#FFFFFF" />
        </motion.g>

        <motion.g
          animate={prefersReducedMotion ? undefined : { x: [22, -26, 22] }}
          transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
          opacity="0.78"
        >
          <rect x="372" y="88" width="96" height="22" rx="11" fill="#FFFFFF" />
          <circle cx="405" cy="87" r="14" fill="#FFFFFF" />
          <circle cx="430" cy="84" r="17" fill="#FFFFFF" />
        </motion.g>

        {/* Soft Rolling City Canopy Hills */}
        <path
          d="M0 330 Q180 260 390 315 T800 295 L800 410 L0 410 Z"
          fill="url(#pbHillBack)"
        />

        {/* Neighborhood Eco-Buildings (Dhaka Residential Terraces) */}
        <g>
          {/* Building 1 (Left Residential Home) */}
          <rect x="54" y="218" width="132" height="162" rx="8" fill="#FFFFFF" stroke="#253B2D" strokeOpacity="0.12" strokeWidth="2" />
          <rect x="54" y="210" width="132" height="14" rx="4" fill="#246B45" />
          {/* Rooftop Garden */}
          <circle cx="80" cy="204" r="11" fill="#3D8B5B" />
          <circle cx="96" cy="201" r="13" fill="#246B45" />
          <circle cx="156" cy="204" r="10" fill="#3D8B5B" />
          {/* Windows */}
          <rect x="74" y="242" width="28" height="26" rx="4" fill="#DCEEDD" />
          <rect x="114" y="242" width="28" height="26" rx="4" fill="#DCEEDD" />
          <rect x="152" y="242" width="18" height="26" rx="4" fill="#E7B85A" fillOpacity="0.55" />
          <rect x="74" y="284" width="28" height="26" rx="4" fill="#DCEEDD" />
          <rect x="114" y="284" width="28" height="26" rx="4" fill="#E7B85A" fillOpacity="0.45" />
          <rect x="102" y="330" width="36" height="50" rx="4" fill="#253B2D" fillOpacity="0.14" />

          {/* Building 2 (Mid-Left Eco Apartment) */}
          <rect x="220" y="176" width="144" height="204" rx="10" fill="#F9FCF6" stroke="#253B2D" strokeOpacity="0.12" strokeWidth="2" />
          <rect x="216" y="168" width="152" height="14" rx="5" fill="#3D8B5B" />
          {/* Balcony & Greenery */}
          <rect x="238" y="202" width="108" height="28" rx="4" fill="#E5F1E2" />
          <rect x="238" y="244" width="108" height="28" rx="4" fill="#DCEEDD" />
          <rect x="238" y="286" width="108" height="28" rx="4" fill="#E5F1E2" />
          <rect x="274" y="332" width="38" height="48" rx="5" fill="#246B45" fillOpacity="0.22" />

          {/* Building 3 (Right Solar Townhouse) */}
          <rect x="526" y="198" width="146" height="182" rx="10" fill="#FFFFFF" stroke="#253B2D" strokeOpacity="0.12" strokeWidth="2" />
          <rect x="520" y="190" width="158" height="14" rx="4" fill="#253B2D" />
          {/* Solar Panel Roof Accent */}
          <polygon points="552,190 618,190 606,170 564,170" fill="#246B45" />
          <line x1="578" y1="170" x2="574" y2="190" stroke="#DCEEDD" strokeWidth="1.5" />
          <line x1="594" y1="170" x2="594" y2="190" stroke="#DCEEDD" strokeWidth="1.5" />
          {/* Windows */}
          <rect x="548" y="220" width="36" height="28" rx="4" fill="#DCEEDD" />
          <rect x="614" y="220" width="36" height="28" rx="4" fill="#E7B85A" fillOpacity="0.45" />
          <rect x="548" y="264" width="36" height="28" rx="4" fill="#E7B85A" fillOpacity="0.35" />
          <rect x="614" y="264" width="36" height="28" rx="4" fill="#DCEEDD" />
          <rect x="580" y="328" width="38" height="52" rx="4" fill="#246B45" fillOpacity="0.2" />
        </g>

        {/* Swaying Neighborhood Trees */}
        {[
          { cx: 36, cy: 318, h: 64, r: 28, delay: 0 },
          { cx: 202, cy: 326, h: 56, r: 24, delay: 0.7 },
          { cx: 438, cy: 314, h: 68, r: 30, delay: 0.3 },
          { cx: 720, cy: 316, h: 66, r: 31, delay: 1.1 },
        ].map((tree, idx) => (
          <motion.g
            key={idx}
            animate={prefersReducedMotion ? undefined : { rotate: [-2.2, 2.2, -2.2] }}
            transition={{ duration: 4.8 + idx * 0.6, repeat: Infinity, ease: 'easeInOut', delay: tree.delay }}
            style={{ transformOrigin: `${tree.cx}px 380px` }}
          >
            <rect x={tree.cx - 4} y={380 - tree.h} width="8" height={tree.h} rx="3" fill="#5D4E3B" />
            <circle cx={tree.cx} cy={tree.cy} r={tree.r} fill="#246B45" />
            <circle cx={tree.cx - 12} cy={tree.cy + 6} r={tree.r * 0.68} fill="#3D8B5B" />
            <circle cx={tree.cx + 12} cy={tree.cy + 4} r={tree.r * 0.62} fill="#3D8B5B" />
          </motion.g>
        ))}

        {/* Sorted Curbside Household Bins */}
        <g transform="translate(148, 352)">
          <rect x="0" y="6" width="16" height="22" rx="3" fill="#246B45" />
          <rect x="-1" y="3" width="18" height="4" rx="1.5" fill="#253B2D" />
          <rect x="20" y="6" width="16" height="22" rx="3" fill="#3D8B5B" />
          <rect x="19" y="3" width="18" height="4" rx="1.5" fill="#253B2D" />
          <rect x="40" y="6" width="16" height="22" rx="3" fill="#E7B85A" />
          <rect x="39" y="3" width="18" height="4" rx="1.5" fill="#253B2D" />
        </g>

        {/* Animated Circular Recycling Orbit Arcs in Mid-Sky */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '445px 142px' }}
          opacity="0.55"
        >
          <circle
            cx="445"
            cy="142"
            r="46"
            fill="none"
            stroke="#246B45"
            strokeWidth="2.5"
            strokeDasharray="16 14"
            strokeLinecap="round"
          />
        </motion.g>
        <g transform="translate(429, 126)">
          <circle cx="16" cy="16" r="20" fill="#FFFFFF" fillOpacity="0.88" stroke="#246B45" strokeOpacity="0.2" strokeWidth="1.5" />
          <path
            d="M23 11C16 11 11 15 11 22C17 22.5 22 18.5 23 11Z"
            fill="#246B45"
          />
          <path d="M11 22C14.5 18.5 17.5 16 21 13" stroke="#E7B85A" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Foreground Sidewalk & Eco Avenue */}
        <rect x="0" y="378" width="800" height="16" fill="#C7DEC9" />
        <rect x="0" y="394" width="800" height="166" fill="url(#pbRoad)" />

        {/* Animated Dashed Road Center Line */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { x: [0, -72] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <rect
              key={i}
              x={i * 72 - 20}
              y="444"
              width="38"
              height="5"
              rx="2.5"
              fill="#DCEEDD"
              fillOpacity="0.45"
            />
          ))}
        </motion.g>

        {/* Animated Household GPS Waypoint Pulse on Curb */}
        <g transform="translate(612, 376)">
          <motion.circle
            cx="0"
            cy="0"
            r="14"
            fill="none"
            stroke="#E7B85A"
            strokeWidth="2.5"
            animate={prefersReducedMotion ? undefined : { scale: [0.6, 1.8], opacity: [0.9, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
            style={{ transformOrigin: '0px 0px' }}
          />
          <circle cx="0" cy="-16" r="10" fill="#E7B85A" stroke="#253B2D" strokeWidth="2" />
          <circle cx="0" cy="-16" r="4" fill="#253B2D" />
        </g>

        {/* Animated Electric Collector Cargo Trike (EV-04) gliding along the neighborhood */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  x: [-70, 320, 320, -70],
                  y: [0, -2, 0, -1, 0],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
            times: [0, 0.45, 0.58, 1],
          }}
        >
          <g transform="translate(150, 354)">
            {/* Shadow */}
            <ellipse cx="78" cy="70" rx="68" ry="8" fill="#142218" fillOpacity="0.38" />

            {/* Cargo Bed with Sorted Bins */}
            <rect x="10" y="14" width="76" height="38" rx="6" fill="#FFFFFF" stroke="#253B2D" strokeWidth="2.5" />
            {/* Organic, Plastic, Metal Bins inside cargo */}
            <rect x="16" y="4" width="18" height="18" rx="3" fill="#246B45" />
            <rect x="38" y="4" width="18" height="18" rx="3" fill="#3D8B5B" />
            <rect x="60" y="4" width="18" height="18" rx="3" fill="#E7B85A" />

            {/* Leaf Mark on Side */}
            <rect x="20" y="25" width="44" height="14" rx="4" fill="#DCEEDD" />
            <circle cx="29" cy="32" r="4" fill="#246B45" />
            <rect x="37" y="30" width="21" height="4" rx="2" fill="#246B45" />

            {/* Chassis & Driver Cab */}
            <path
              d="M84 18 L116 18 L130 34 L132 52 L84 52 Z"
              fill="#246B45"
              stroke="#253B2D"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Windshield */}
            <polygon points="94,22 113,22 123,34 94,34" fill="#DCEEDD" />
            {/* Headlight Beam */}
            <polygon points="133,39 162,33 162,49 133,45" fill="#E7B85A" fillOpacity="0.35" />
            <circle cx="132" cy="42" r="4" fill="#E7B85A" />

            {/* Rear & Front Spinning Wheels */}
            {[34, 114].map((wx, idx) => (
              <motion.g
                key={idx}
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: `${wx}px 58px` }}
              >
                <circle cx={wx} cy="58" r="13" fill="#1C2C21" stroke="#FFFFFF" strokeWidth="2.5" />
                <circle cx={wx} cy="58" r="5" fill="#E7B85A" />
                <line x1={wx - 9} y1="58" x2={wx + 9} y2="58" stroke="#DCEEDD" strokeWidth="1.5" />
                <line x1={wx} y1="49" x2={wx} y2="67" stroke="#DCEEDD" strokeWidth="1.5" />
              </motion.g>
            ))}
          </g>
        </motion.g>

        {/* Gently Floating Botanical Leaves */}
        <motion.path
          d="M275 110C263 110 254 118 254 130C265 131 274 123 275 110Z"
          fill="#3D8B5B"
          fillOpacity="0.55"
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, -14, 0], x: [0, 10, 0], rotate: [0, 14, 0] }
          }
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '264px 120px' }}
        />
        <motion.path
          d="M540 94C529 94 521 101 521 112C531 112 539 105 540 94Z"
          fill="#246B45"
          fillOpacity="0.45"
          animate={
            prefersReducedMotion
              ? undefined
              : { y: [0, 12, 0], x: [0, -8, 0], rotate: [0, -12, 0] }
          }
          transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          style={{ transformOrigin: '530px 103px' }}
        />
      </svg>

      {/* Bottom Scrim Caption */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#253B2D]/90 via-[#253B2D]/45 to-transparent p-6 text-white">
        <p className="text-xs font-medium text-[#DCEEDD]">
          {lang === 'bn'
            ? 'লাইভ ওয়ার্ড-ভিত্তিক সংগ্রহ ও রিসাইক্লিং মডেল'
            : 'Verified Neighborhood Recovery Model'}
        </p>
        <p className="text-sm sm:text-base font-semibold mt-0.5">{tagline}</p>
      </div>
    </div>
  );
};
