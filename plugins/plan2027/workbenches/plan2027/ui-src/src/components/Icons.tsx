import React from "react";

const S = ({
  children,
  size = 18,
}: {
  children: React.ReactNode;
  size?: number;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.35"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const Sun = () => (
  <S>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
  </S>
);
export const Cloud = () => (
  <S>
    <path d="M7 18h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6-1.2A3.7 3.7 0 0 0 7 18Z" />
  </S>
);
export const Rain = () => (
  <S>
    <path d="M7 15h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6-1.2A3.7 3.7 0 0 0 7 15Z" />
    <path d="M9 18.5 8 21M12.5 18.5 11.5 21M16 18.5 15 21" />
  </S>
);
export const Snow = () => (
  <S>
    <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
  </S>
);
export const Storm = () => (
  <S>
    <path d="M7 14h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6-1.2A3.7 3.7 0 0 0 7 14Z" />
    <path d="M13 16l-3 5h4l-2 3" />
  </S>
);
export const Wind = () => (
  <S>
    <path d="M3 9h11a3 3 0 1 0-3-3M3 15h13a3 3 0 1 1-3 3" />
  </S>
);
export const Face = ({ level }: { level: number }) => {
  const mouths = [
    "M8.5 16.5c1-1.4 2-2 3.5-2s2.5.6 3.5 2",
    "M8.8 16.2c1-.8 2-1.2 3.2-1.2s2.2.4 3.2 1.2",
    "M8.8 16h6.4",
    "M9 17.4c1-.9 2-1.3 3-1.3s2 .4 3 1.3",
    "M8.6 18c1-1.6 2.2-2.4 3.4-2.4s2.4.8 3.4 2.4",
  ];
  return (
    <S size={17}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M9 10.2h.01M15 10.2h.01" strokeWidth="2" />
      <path d={mouths[Math.max(0, Math.min(4, level))]} />
    </S>
  );
};
export const Cup = ({ on }: { on: boolean }) => (
  <S size={16}>
    <path
      d="M5.5 7h9v8.5a3.5 3.5 0 0 1-3.5 3.5H9a3.5 3.5 0 0 1-3.5-3.5V7Z"
      fill={on ? "currentColor" : "none"}
      fillOpacity={on ? 0.18 : 0}
    />
    <path d="M14.5 9.5h1.8a2.2 2.2 0 0 1 0 4.4h-1.8" />
  </S>
);
export const Star = ({ on }: { on: boolean }) => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill={on ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="1.2"
    aria-hidden="true"
  >
    <path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.6 9.7l5.8-.8L12 3.6Z" />
  </svg>
);

export const Calendar = () => (
  <S>
    <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
  </S>
);
export const Target = () => (
  <S>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.6" />
    <circle cx="12" cy="12" r="1" />
  </S>
);
export const Book = () => (
  <S>
    <path d="M4 5.5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4V5.5Z" />
    <path d="M20 5.5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6V5.5Z" />
  </S>
);
export const Film = () => (
  <S>
    <rect x="3.5" y="5" width="17" height="14" rx="2" />
    <path d="M8 5v14M16 5v14M3.5 12h17" />
  </S>
);
export const Coin = () => (
  <S>
    <rect x="3.5" y="6.5" width="17" height="11" rx="2" />
    <path d="M3.5 10.5h17M7 14.5h3" />
  </S>
);
export const Plane = () => (
  <S>
    <path d="M10.5 13.5 4 11l16-6-6 16-2.5-6.5Z" />
  </S>
);
export const Gift = () => (
  <S>
    <rect x="4" y="9" width="16" height="11" rx="1.5" />
    <path d="M4 13h16M12 9v11M8.5 9a2.5 2.5 0 1 1 0-5C10.5 4 12 9 12 9s1.5-5 3.5-5a2.5 2.5 0 1 1 0 5" />
  </S>
);
export const Check = () => (
  <S>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="M8 12.4l2.8 2.8L16.4 9" />
  </S>
);
export const Note = () => (
  <S>
    <path d="M6 3.5h12v17H6z" />
    <path d="M9 8h6M9 12h6M9 16h4" />
  </S>
);
export const Gear = () => (
  <S>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 3v2.4M12 18.6V21M4.2 7.5l2 1.2M17.8 15.3l2 1.2M19.8 7.5l-2 1.2M6.2 15.3l-2 1.2" />
  </S>
);
export const Pen = () => (
  <S>
    <path d="M4 20l3.6-.9 10-10a2.2 2.2 0 0 0-3.1-3.1l-10 10L4 20Z" />
    <path d="M13.2 6.8 17 10.6" />
  </S>
);
export const CloudDot = () => (
  <S size={15}>
    <path d="M7 17h9.2a3.2 3.2 0 0 0 .2-6.4A4.6 4.6 0 0 0 8 9.6A3.4 3.4 0 0 0 7 17Z" />
  </S>
);
