import React from 'react';

interface BrandMarkProps {
  size?: number;
  inverted?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 32,
  inverted = false,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill={inverted ? '#2675E8' : '#123B75'}
      />
      <circle
        cx="18"
        cy="18"
        r="8.5"
        stroke="#FFFFFF"
        strokeWidth="2.5"
      />
      <path
        d="M24.2 24.2L30.5 30.5"
        stroke="#65B5FF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="3" fill="#65B5FF" />
    </svg>
  );
};
