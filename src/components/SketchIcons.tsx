import React from 'react';
import {
  AccessoryId,
  EyeStyleId,
  HeadShapeId,
  MouthStyleId,
  PatternId,
} from '../types/puppet';

export const MascotEmblem: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 80 92" className="w-14 h-16 shrink-0" aria-hidden="true">
    <path
      d="M28 66 L22 86 L58 86 L52 66 Z"
      fill={color}
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <circle
      cx="40"
      cy="36"
      r="27"
      fill="#FFFFFF"
      stroke="currentColor"
      strokeWidth="2.8"
    />
    {/* Eyes with lashes */}
    <ellipse cx="29" cy="29" rx="7" ry="8" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <ellipse cx="51" cy="29" rx="7" ry="8" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <path d="M22 24 L17 19 M24 22 L21 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M58 24 L63 19 M56 22 L59 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    {/* Heart/curly puppet lips */}
    <path
      d="M25 48 C29 40, 37 43, 40 47 C43 43, 51 40, 55 48 C53 56, 44 58, 40 55 C36 58, 27 56, 25 48 Z"
      fill={color}
      stroke="currentColor"
      strokeWidth="2.2"
    />
  </svg>
);

export const HeadShapeIcon: React.FC<{ shape: HeadShapeId; active?: boolean }> = ({
  shape,
  active,
}) => {
  const fill = active ? 'currentColor' : 'none';
  return (
    <svg viewBox="0 0 140 86" className="w-full h-16" aria-hidden="true">
      {shape === 'sock-classic' && (
        <path
          d="M16 42 C10 24, 34 16, 56 17 C78 18, 90 6, 112 8 C130 10, 136 30, 128 52 C120 72, 96 76, 68 70 C40 64, 22 58, 16 42 Z"
          fill={fill}
          fillOpacity={active ? 0.14 : 0}
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {shape === 'sock-long' && (
        <path
          d="M8 50 C4 34, 26 26, 54 27 C80 28, 94 10, 116 10 C132 10, 136 28, 126 44 C116 62, 86 72, 48 68 C22 65, 10 60, 8 50 Z"
          fill={fill}
          fillOpacity={active ? 0.14 : 0}
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {shape === 'sock-boot' && (
        <path
          d="M18 42 C12 24, 34 16, 58 17 C80 18, 92 6, 112 8 C128 10, 130 34, 126 66 C124 78, 108 80, 82 78 C54 76, 30 62, 18 42 Z"
          fill={fill}
          fillOpacity={active ? 0.14 : 0}
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const PatternIcon: React.FC<{ pattern: PatternId }> = ({ pattern }) => (
  <svg viewBox="0 0 96 58" className="w-16 h-10 shrink-0" aria-hidden="true">
    <path
      d="M12 34 C8 20, 26 14, 44 15 C58 16, 68 8, 80 10 C90 12, 92 26, 86 40 C80 50, 62 52, 42 48 C24 44, 14 42, 12 34 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
    />
    {pattern === 'spots' && (
      <>
        <ellipse cx="64" cy="18" rx="9" ry="6" fill="currentColor" fillOpacity="0.35" />
        <ellipse cx="74" cy="36" rx="10" ry="7" fill="currentColor" fillOpacity="0.35" />
        <ellipse cx="32" cy="24" rx="7" ry="5" fill="currentColor" fillOpacity="0.35" />
      </>
    )}
    {pattern === 'stripes' && (
      <>
        <path d="M52 13 C56 26, 54 38, 48 48" stroke="currentColor" strokeWidth="4" strokeOpacity="0.55" fill="none" />
        <path d="M68 10 C72 24, 70 38, 64 49" stroke="currentColor" strokeWidth="4" strokeOpacity="0.55" fill="none" />
      </>
    )}
    {pattern === 'stitched' && (
      <>
        <path d="M36 16 C48 26, 62 34, 82 40" stroke="currentColor" strokeWidth="2.2" fill="none" />
        <path d="M44 19 L41 25 M56 26 L53 32 M68 32 L65 38" stroke="currentColor" strokeWidth="2" />
      </>
    )}
  </svg>
);

export const EyeIcon: React.FC<{ styleId: EyeStyleId }> = ({ styleId }) => (
  <svg viewBox="0 0 80 52" className="w-14 h-9" aria-hidden="true">
    <path
      d="M10 30 C7 18, 22 12, 38 13 C50 14, 58 8, 68 10 C76 12, 76 24, 70 36 C64 44, 48 45, 32 42 C18 39, 12 37, 10 30 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
    />
    {styleId === 'spiral' && (
      <path
        d="M52 21 C54 21, 55 24, 52 25 C48 26, 47 19, 52 18 C58 17, 60 27, 52 29 C44 30, 42 15, 53 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    )}
    {styleId === 'slit' && (
      <>
        <ellipse cx="52" cy="22" rx="8" ry="6" fill="none" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="52" cy="22" rx="2" ry="5" fill="currentColor" />
      </>
    )}
    {styleId === 'button' && (
      <>
        <circle cx="52" cy="22" r="8" fill="currentColor" />
        <path d="M49 19 L55 25 M55 19 L49 25" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
    {styleId === 'x-stitch' && (
      <>
        <circle cx="52" cy="22" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M48 18 L56 26 M56 18 L48 26" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </>
    )}
    {styleId === 'triangle' && (
      <>
        <polygon points="52,14 60,28 44,28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="52" cy="24" r="2.2" fill="currentColor" />
      </>
    )}
  </svg>
);

export const MovingEyesIcon: React.FC = () => (
  <svg viewBox="0 0 80 52" className="w-14 h-9" aria-hidden="true">
    <path
      d="M10 30 C7 18, 22 12, 38 13 C50 14, 58 8, 68 10 C76 12, 76 24, 70 36 C64 44, 48 45, 32 42 C18 39, 12 37, 10 30 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
    />
    <circle cx="48" cy="22" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="46" cy="22" r="2.6" fill="currentColor" />
    <path d="M36 22 L31 22 M33 19 L30 22 L33 25" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M60 22 L65 22 M63 19 L66 22 L63 25" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const FourJawedIcon: React.FC = () => (
  <svg viewBox="0 0 56 44" className="w-12 h-9 shrink-0" aria-hidden="true">
    <rect x="6" y="4" width="44" height="36" rx="4" fill="none" stroke="currentColor" strokeWidth="2.4" />
    <path d="M6 4 L28 22 L50 4" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <path d="M6 40 L28 22 L50 40" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <circle cx="28" cy="22" r="4" fill="currentColor" />
  </svg>
);

export const MouthIcon: React.FC<{ styleId: MouthStyleId }> = ({ styleId }) => (
  <svg viewBox="0 0 80 48" className="w-14 h-8" aria-hidden="true">
    <path
      d="M10 28 C7 18, 22 12, 38 13 C50 14, 58 8, 68 10 C75 12, 75 23, 69 34 C63 41, 47 42, 32 39 C18 37, 12 35, 10 28 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
    />
    {styleId === 'zigzag' && (
      <path d="M16 28 L22 23 L27 30 L32 23 L38 29" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    )}
    {styleId === 'smile' && (
      <path d="M16 26 Q27 34 38 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    )}
    {styleId === 'idk' && (
      <path d="M16 30 C22 23, 29 31, 37 23" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    )}
  </svg>
);

export const AccessoryIcon: React.FC<{ id: AccessoryId }> = ({ id }) => (
  <svg viewBox="0 0 84 56" className="w-16 h-11" aria-hidden="true">
    {id === 'fur' && (
      <>
        <path
          d="M14 34 C12 22, 26 16, 40 17 C52 17, 60 12, 66 20 C70 30, 62 42, 42 42 C24 42, 16 40, 14 34 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M54 11 C62 8, 72 14, 70 22 C77 25, 76 36, 68 38 C70 46, 58 50, 52 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </>
    )}
    {id === 'ears' && (
      <>
        <path
          d="M14 36 C12 24, 28 18, 44 19 C58 20, 68 18, 72 28 C74 38, 62 45, 42 44 C24 43, 16 42, 14 36 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path d="M36 18 L43 4 L52 18 M50 18 L60 4 L66 21" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      </>
    )}
    {id === 'piercings' && (
      <>
        <path
          d="M14 34 C12 22, 26 16, 42 17 C56 18, 64 12, 72 16 C78 20, 76 34, 66 41 C54 46, 26 44, 14 34 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="14" cy="36" r="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="48" cy="14" r="2.2" fill="currentColor" />
        <circle cx="55" cy="14" r="2.2" fill="currentColor" />
      </>
    )}
    {id === 'nose' && (
      <>
        <path
          d="M14 34 C12 22, 26 16, 42 17 C56 18, 64 12, 72 16 C78 20, 76 34, 66 41 C54 46, 26 44, 14 34 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <circle cx="18" cy="24" r="5" fill="currentColor" />
      </>
    )}
    {id === 'scars' && (
      <>
        <path
          d="M16 32 C16 20, 32 14, 52 16 C66 18, 74 26, 68 38 C60 46, 30 46, 16 32 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path d="M28 24 L56 33 M35 22 L32 29 M44 25 L41 32 M52 28 L49 35" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
    {id === 'tentacles' && (
      <>
        <path
          d="M18 28 C16 18, 30 12, 46 14 C60 16, 68 20, 68 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M24 28 C20 40, 14 48, 20 50 M38 30 C36 42, 42 50, 48 48 M54 29 C58 40, 68 46, 72 42"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </>
    )}
    {id === 'wings' && (
      <>
        <path
          d="M14 34 C12 22, 26 16, 42 17 C56 18, 64 24, 62 36 C56 44, 28 44, 14 34 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M52 22 C60 8, 76 8, 76 20 C72 24, 68 24, 72 28 C66 32, 60 30, 56 29"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </>
    )}
  </svg>
);
