import { useEffect, useState } from 'react';
import { MenuItem } from '../types/foodcourt';
import { Utensils } from 'lucide-react';

interface DishVisualProps {
  item: MenuItem;
  className?: string;
  eager?: boolean;
}

function CustomCulinarySvg({ svgKey }: { svgKey?: MenuItem['svgKey'] }) {
  if (svgKey === 'filter_coffee') {
    return (
      <svg
        viewBox="0 0 160 120"
        className="w-full h-full"
        role="img"
        aria-label="South Indian Filter Coffee in brass davara tumbler"
      >
        <rect width="160" height="120" fill="#F3EFEA" />
        <ellipse cx="80" cy="96" rx="44" ry="8" fill="#E2D9CE" />
        {/* Steam wisps */}
        <path
          d="M66 36 C62 28, 70 22, 66 14"
          stroke="#A89683"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M80 33 C76 24, 84 18, 80 10"
          stroke="#A89683"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M94 36 C90 28, 98 22, 94 14"
          stroke="#A89683"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Brass Davara Bowl */}
        <path
          d="M46 76 C46 93, 114 93, 114 76 Z"
          fill="#C88D32"
          stroke="#9A681E"
          strokeWidth="2"
        />
        <ellipse cx="80" cy="76" rx="34" ry="6" fill="#DBA144" stroke="#9A681E" strokeWidth="1.5" />
        {/* Brass Tumbler */}
        <path
          d="M61 44 L99 44 L94 82 C94 86, 66 86, 66 82 Z"
          fill="#E5B15B"
          stroke="#9A681E"
          strokeWidth="2"
        />
        {/* Frothy coffee top */}
        <ellipse cx="80" cy="44" rx="19" ry="5" fill="#F6E6D0" stroke="#9A681E" strokeWidth="1.5" />
        <ellipse cx="80" cy="44" rx="14" ry="3.2" fill="#8B5A2B" opacity="0.35" />
      </svg>
    );
  }

  if (svgKey === 'samosa') {
    return (
      <svg
        viewBox="0 0 160 120"
        className="w-full h-full"
        role="img"
        aria-label="Two crispy golden samosas with mint chutney"
      >
        <rect width="160" height="120" fill="#F4F1EC" />
        {/* Ceramic Plate */}
        <ellipse cx="80" cy="74" rx="58" ry="26" fill="#FFFFFF" stroke="#E2DCD3" strokeWidth="2" />
        <ellipse cx="80" cy="74" rx="46" ry="19" fill="#FAF8F5" />
        {/* Mint Chutney Bowl */}
        <ellipse cx="110" cy="72" rx="14" ry="8" fill="#E5E7EB" stroke="#CBD5E1" strokeWidth="1.5" />
        <ellipse cx="110" cy="70" rx="11" ry="5.5" fill="#16A34A" />
        {/* Back Samosa */}
        <path
          d="M52 74 L74 36 L94 74 Z"
          fill="#D97706"
          stroke="#92400E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M56 71 L74 41 L88 71" fill="#F59E0B" opacity="0.65" />
        {/* Front Samosa */}
        <path
          d="M40 82 L66 42 L90 82 Z"
          fill="#F59E0B"
          stroke="#92400E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M44 79 L66 47 L85 79 Z"
          fill="#FBBF24"
          opacity="0.7"
        />
        {/* Crisp edge crimping dots */}
        <circle cx="58" cy="64" r="1.5" fill="#92400E" opacity="0.5" />
        <circle cx="67" cy="68" r="1.5" fill="#92400E" opacity="0.5" />
        <circle cx="72" cy="58" r="1.5" fill="#92400E" opacity="0.5" />
      </svg>
    );
  }

  // Lime soda
  return (
    <svg
      viewBox="0 0 160 120"
      className="w-full h-full"
      role="img"
      aria-label="Chilled fresh lime soda glass with lime slice"
    >
      <rect width="160" height="120" fill="#EFF5F2" />
      <ellipse cx="80" cy="100" rx="32" ry="6" fill="#D5E3DC" />
      {/* Lime slice on rim */}
      <circle cx="101" cy="34" r="13" fill="#16A34A" />
      <circle cx="101" cy="34" r="10" fill="#BEF264" />
      <line x1="101" y1="24" x2="101" y2="44" stroke="#16A34A" strokeWidth="1.2" />
      <line x1="91" y1="34" x2="111" y2="34" stroke="#16A34A" strokeWidth="1.2" />
      {/* Tall glass */}
      <path
        d="M58 28 L102 28 L95 96 C95 99, 65 99, 65 96 Z"
        fill="#FFFFFF"
        fillOpacity="0.82"
        stroke="#94A3B8"
        strokeWidth="2"
      />
      {/* Fizzing liquid */}
      <path
        d="M61 44 L99 44 L93 93 C93 95, 67 95, 67 93 Z"
        fill="#D9F99D"
        fillOpacity="0.75"
      />
      {/* Ice cubes & bubbles */}
      <rect x="68" y="48" width="12" height="12" rx="2" fill="#FFFFFF" fillOpacity="0.75" transform="rotate(-10 74 54)" />
      <rect x="81" y="54" width="11" height="11" rx="2" fill="#FFFFFF" fillOpacity="0.7" transform="rotate(14 86 59)" />
      <circle cx="74" cy="78" r="2.2" fill="#FFFFFF" />
      <circle cx="84" cy="72" r="1.8" fill="#FFFFFF" />
      <circle cx="79" cy="86" r="1.5" fill="#FFFFFF" />
      {/* Straw */}
      <line x1="74" y1="16" x2="86" y2="88" stroke="#EA580C" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function DishVisual({ item, className = '', eager = false }: DishVisualProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [item.imageUrl]);

  if (item.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F3F5] ${className}`}>
        <img
          src={item.imageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
          loading={eager ? 'eager' : 'lazy'}
        />
      </div>
    );
  }

  if (item.svgKey) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F3F5] ${className}`}>
        <CustomCulinarySvg svgKey={item.svgKey} />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0] flex flex-col items-center justify-center text-[#64748B] p-3 ${className}`}
    >
      <Utensils className="w-6 h-6 mb-1" />
      <span className="text-xs font-medium text-center leading-tight line-clamp-2">
        {item.name}
      </span>
    </div>
  );
}
