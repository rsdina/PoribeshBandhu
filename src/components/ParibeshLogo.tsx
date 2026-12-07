import React from 'react';
import { Language } from '../types';

interface ParibeshLogoProps {
  variant?: 'english' | 'bilingual' | 'icon';
  tone?: 'dark' | 'light';
  lang?: Language;
  size?: 'sm' | 'md' | 'lg';
}

export const ParibeshLogo: React.FC<ParibeshLogoProps> = ({
  variant = 'english',
  tone = 'dark',
  lang = 'en',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 44 : 38;
  const wordmarkColor = tone === 'light' ? 'text-white' : 'text-[#253B2D]';
  const subColor = tone === 'light' ? 'text-[#DCEEDD]' : 'text-[#246B45]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {/* Original Brand Mark: Minimal leaf + circular recycling arc + community embrace */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="11"
          fill={tone === 'light' ? '#3D8B5B' : '#246B45'}
        />
        {/* Circular recycling arc */}
        <path
          d="M20 8.2A11.8 11.8 0 1 1 9.1 24.4"
          stroke="#DCEEDD"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M7.8 21.4L9.1 24.8L12.5 23.5"
          stroke="#DCEEDD"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Subtle community cradle arc at base */}
        <path
          d="M12.5 28.6C14.7 30.8 17.3 31.8 20 31.8C22.7 31.8 25.3 30.8 27.5 28.6"
          stroke="#E7B85A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Minimal green/gold leaf */}
        <path
          d="M25.8 13.4C20.2 13.4 15.8 17.1 15.5 22.8C20.3 23.2 25.2 20.1 25.8 13.4Z"
          fill="#E7B85A"
        />
        <path
          d="M15.6 22.7C18.3 20.2 21.2 18.1 24.4 16.3"
          stroke={tone === 'light' ? '#253B2D' : '#246B45'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      {variant !== 'icon' && (
        <span className="inline-flex items-baseline gap-2">
          <span
            className={`font-display font-bold tracking-tight ${
              size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-[18px]'
            } ${wordmarkColor}`}
          >
            {lang === 'bn' && variant === 'english' ? 'পরিবেশবন্ধু' : 'ParibeshBondhu'}
          </span>
          {variant === 'bilingual' && (
            <span className={`font-bn text-sm font-semibold ${subColor}`}>
              পরিবেশবন্ধু
            </span>
          )}
        </span>
      )}
    </span>
  );
};
