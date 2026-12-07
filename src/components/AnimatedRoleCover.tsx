import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Language } from '../types';

interface AnimatedRoleCoverProps {
  variant: 'household' | 'collector';
  lang: Language;
  compact?: boolean;
  className?: string;
}

export const AnimatedRoleCover: React.FC<AnimatedRoleCoverProps> = ({
  variant,
  lang,
  compact = false,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (variant === 'household') {
    return (
      <div
        role="img"
        aria-label={
          lang === 'bn'
            ? 'অ্যানিমেটেড পরিবার বর্জ্য বাছাই ও পিকআপ দৃশ্য'
            : 'Animated household eco-sorting and doorstep pickup illustration'
        }
        className={`relative overflow-hidden rounded-xl border border-[#253B2D]/10 bg-gradient-to-br from-[#F3F7ED] via-[#E5F2E3] to-[#DCEEDD] ${
          compact ? 'h-32 sm:h-36' : 'h-44 sm:h-52'
        } ${className}`}
      >
        <svg
          viewBox="0 0 480 240"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block select-none"
        >
          <defs>
            <linearGradient id="hhSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5F9EE" />
              <stop offset="100%" stopColor="#DCEEE0" />
            </linearGradient>
          </defs>
          <rect width="480" height="240" fill="url(#hhSky)" />

          {/* Sun Halo */}
          <motion.circle
            cx="396"
            cy="52"
            r="34"
            fill="#E7B85A"
            fillOpacity="0.22"
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.12, 1], opacity: [0.22, 0.36, 0.22] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '396px 52px' }}
          />
          <circle cx="396" cy="52" r="18" fill="#E7B85A" fillOpacity="0.85" />

          {/* Soft Drifting Cloud */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { x: [-12, 18, -12] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            opacity="0.85"
          >
            <rect x="46" y="34" width="76" height="18" rx="9" fill="#FFFFFF" />
            <circle cx="72" cy="34" r="11" fill="#FFFFFF" />
            <circle cx="94" cy="31" r="14" fill="#FFFFFF" />
          </motion.g>

          {/* Background Garden Slope */}
          <path d="M0 185 Q160 152 320 178 T480 168 L480 240 L0 240 Z" fill="#C2DEC6" />
          <rect x="0" y="198" width="480" height="42" fill="#253B2D" fillOpacity="0.08" />

          {/* Cozy Household Home */}
          <g transform="translate(48, 74)">
            {/* Roof */}
            <polygon points="-8,42 74,0 156,42" fill="#246B45" />
            <polygon points="8,42 74,10 140,42" fill="#3D8B5B" />
            {/* House Body */}
            <rect x="6" y="42" width="136" height="90" rx="6" fill="#FFFFFF" stroke="#253B2D" strokeOpacity="0.14" strokeWidth="2" />
            {/* Windows */}
            <rect x="24" y="62" width="32" height="28" rx="4" fill="#DCEEDD" />
            <rect x="92" y="62" width="32" height="28" rx="4" fill="#E7B85A" fillOpacity="0.45" />
            {/* Door */}
            <rect x="61" y="84" width="26" height="48" rx="4" fill="#246B45" />
            <circle cx="81" cy="108" r="2.2" fill="#E7B85A" />
          </g>

          {/* Gently Swaying Balcony Tree */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '240px 202px' }}
          >
            <rect x="236" y="144" width="8" height="58" rx="3" fill="#5D4E3B" />
            <circle cx="240" cy="132" r="26" fill="#246B45" />
            <circle cx="226" cy="140" r="17" fill="#3D8B5B" />
            <circle cx="254" cy="138" r="16" fill="#3D8B5B" />
          </motion.g>

          {/* Animated Sorted Household Recycling Bins */}
          <g transform="translate(274, 150)">
            {/* Green Organic Bin */}
            <motion.g
              animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="0" y="14" width="34" height="42" rx="5" fill="#246B45" />
              <rect x="-2" y="8" width="38" height="7" rx="2.5" fill="#253B2D" />
              <circle cx="17" cy="34" r="6" fill="#DCEEDD" />
            </motion.g>

            {/* Sage Plastic Bin */}
            <motion.g
              animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            >
              <rect x="44" y="14" width="34" height="42" rx="5" fill="#3D8B5B" />
              <rect x="42" y="8" width="38" height="7" rx="2.5" fill="#253B2D" />
              <rect x="55" y="28" width="12" height="12" rx="2" fill="#FFFFFF" fillOpacity="0.85" />
            </motion.g>

            {/* Earth Gold Metal/Paper Bin */}
            <motion.g
              animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            >
              <rect x="88" y="14" width="34" height="42" rx="5" fill="#E7B85A" />
              <rect x="86" y="8" width="38" height="7" rx="2.5" fill="#253B2D" />
              <polygon points="105,27 112,39 98,39" fill="#253B2D" fillOpacity="0.8" />
            </motion.g>
          </g>

          {/* Floating Botanical Leaves */}
          <motion.path
            d="M312 88C302 88 294 95 294 105C304 106 311 99 312 88Z"
            fill="#246B45"
            fillOpacity="0.5"
            animate={prefersReducedMotion ? undefined : { y: [0, -10, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '303px 96px' }}
          />
          <motion.path
            d="M428 118C419 118 412 124 412 133C421 134 427 128 428 118Z"
            fill="#3D8B5B"
            fillOpacity="0.55"
            animate={prefersReducedMotion ? undefined : { y: [0, 9, 0], rotate: [0, -10, 0] }}
            transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            style={{ transformOrigin: '420px 125px' }}
          />
        </svg>
      </div>
    );
  }

  // Collector Animated Cover Scene
  return (
    <div
      role="img"
      aria-label={
        lang === 'bn'
          ? 'অ্যানিমেটেড পরিবেশবন্ধু সংগ্রাহক রুট ও ইলেকট্রিক ভ্যান দৃশ্য'
          : 'Animated ParibeshBondhu collector electric trike route illustration'
      }
      className={`relative overflow-hidden rounded-xl border border-[#253B2D]/10 bg-gradient-to-br from-[#253B2D] via-[#2A4735] to-[#1E3325] ${
        compact ? 'h-32 sm:h-36' : 'h-44 sm:h-52'
      } ${className}`}
    >
      <svg
        viewBox="0 0 480 240"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block select-none"
      >
        <defs>
          <linearGradient id="colBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#253B2D" />
            <stop offset="100%" stopColor="#1B2E22" />
          </linearGradient>
        </defs>
        <rect width="480" height="240" fill="url(#colBg)" />

        {/* Subtle Map Route Grid Lines */}
        <path
          d="M0 70 Q150 45 270 82 T480 62"
          fill="none"
          stroke="#3D8B5B"
          strokeOpacity="0.3"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        <path
          d="M40 120 Q190 95 330 128 T480 108"
          fill="none"
          stroke="#DCEEDD"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />

        {/* Silhouetted Neighborhood Buildings */}
        <g fill="#3D8B5B" fillOpacity="0.24">
          <rect x="34" y="76" width="56" height="100" rx="4" />
          <rect x="110" y="54" width="68" height="122" rx="4" />
          <rect x="292" y="64" width="62" height="112" rx="4" />
          <rect x="374" y="84" width="58" height="92" rx="4" />
        </g>

        {/* Animated Household Pickup Pin Beacon */}
        <g transform="translate(396, 152)">
          <motion.circle
            cx="0"
            cy="0"
            r="12"
            fill="none"
            stroke="#E7B85A"
            strokeWidth="2"
            animate={prefersReducedMotion ? undefined : { scale: [0.6, 1.8], opacity: [0.95, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
            style={{ transformOrigin: '0px 0px' }}
          />
          <circle cx="0" cy="-14" r="8" fill="#E7B85A" />
          <circle cx="0" cy="-14" r="3" fill="#253B2D" />
        </g>

        {/* Road & Animated Street Dashes */}
        <rect x="0" y="172" width="480" height="68" fill="#17271D" />
        <motion.g
          animate={prefersReducedMotion ? undefined : { x: [0, -56] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
        >
          {Array.from({ length: 11 }).map((_, idx) => (
            <rect
              key={idx}
              x={idx * 56 - 20}
              y="204"
              width="28"
              height="4"
              rx="2"
              fill="#DCEEDD"
              fillOpacity="0.35"
            />
          ))}
        </motion.g>

        {/* Gliding Electric Collector Cargo Trike */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  x: [-24, 155, 155, -24],
                  y: [0, -1.5, 0, -1, 0],
                }
          }
          transition={{
            duration: 9.5,
            repeat: Infinity,
            ease: 'easeInOut',
            times: [0, 0.45, 0.58, 1],
          }}
        >
          <g transform="translate(82, 130)">
            <ellipse cx="66" cy="60" rx="56" ry="6" fill="#0E1912" fillOpacity="0.55" />
            {/* Cargo Box */}
            <rect x="8" y="12" width="64" height="32" rx="5" fill="#FFFFFF" stroke="#253B2D" strokeWidth="2" />
            <rect x="14" y="3" width="15" height="15" rx="3" fill="#246B45" />
            <rect x="33" y="3" width="15" height="15" rx="3" fill="#3D8B5B" />
            <rect x="52" y="3" width="15" height="15" rx="3" fill="#E7B85A" />

            {/* Cab */}
            <path d="M70 14 L98 14 L112 28 L114 44 L70 44 Z" fill="#3D8B5B" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="79,18 96,18 105,28 79,28" fill="#DCEEDD" />
            <polygon points="114,32 142,26 142,41 114,38" fill="#E7B85A" fillOpacity="0.4" />
            <circle cx="114" cy="35" r="3.5" fill="#E7B85A" />

            {/* Spinning Wheels */}
            {[28, 97].map((wx, idx) => (
              <motion.g
                key={idx}
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: `${wx}px 49px` }}
              >
                <circle cx={wx} cy="49" r="11" fill="#17271D" stroke="#FFFFFF" strokeWidth="2" />
                <circle cx={wx} cy="49" r="4" fill="#E7B85A" />
                <line x1={wx - 7} y1="49" x2={wx + 7} y2="49" stroke="#DCEEDD" strokeWidth="1.3" />
                <line x1={wx} y1="42" x2={wx} y2="56" stroke="#DCEEDD" strokeWidth="1.3" />
              </motion.g>
            ))}
          </g>
        </motion.g>
      </svg>
    </div>
  );
};

interface AnimatedCollectorAvatarProps {
  className?: string;
}

export const AnimatedCollectorAvatar: React.FC<AnimatedCollectorAvatarProps> = ({
  className = 'w-14 h-14 rounded-xl',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden border border-[#246B45]/20 bg-gradient-to-br from-[#246B45] to-[#253B2D] flex items-center justify-center shrink-0 ${className}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full block">
        <motion.circle
          cx="32"
          cy="32"
          r="25"
          fill="none"
          stroke="#E7B85A"
          strokeWidth="1.8"
          strokeDasharray="10 8"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '32px 32px' }}
          opacity="0.7"
        />
        <motion.g
          animate={prefersReducedMotion ? undefined : { y: [0, -1.5, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Eco Collector Helmet + Vest Silhouette */}
          <circle cx="32" cy="24" r="9" fill="#F3F7ED" />
          <path d="M22 23 C22 15, 42 15, 42 23 Z" fill="#E7B85A" />
          <path d="M17 48 C17 37, 47 37, 47 48 Z" fill="#3D8B5B" />
          <path d="M27 37 L32 45 L37 37" fill="none" stroke="#E7B85A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
      </svg>
    </div>
  );
};
