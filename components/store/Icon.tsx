// ไอคอนเส้นตามไฟล์ Figma (stroke 1.5)
const PATHS: Record<string, React.ReactNode> = {
  menu: <path d="M2 6h20M2 12h20M2 18h20" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  snow: <g strokeWidth="1.15">{[0, 60, 120, 180, 240, 300].map((deg) => <path key={deg} transform={`rotate(${deg} 12 12)`} d="M12 1.3V12m-3-8 3 3 3-3" />)}</g>,
  light: <path strokeWidth="1.2" d="M3 21 17 7M6 18c-1-3-1-6 2-9l5-5c5-5 13 2 7 8l-1 1-6 1 3 2q-5 5-10 2Zm4-11-.3 7" />,
  heat: <path strokeWidth="1.15" d="M2 13h20M5 13a7 7 0 0 1 14 0M12 1v2M4 4l1.5 1.5M20 4l-1.5 1.5M3 17q2-2 5 0t5 0 5 0 4 0M3 21q2-2 5 0t5 0 5 0 4 0" />,
  layers: <path strokeWidth="1.2" d="m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5" />,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
  member: <><circle cx="12" cy="7.6" r="4.1" /><path d="M4 21v-1.2a8 6 0 0 1 16 0V21" /></>,
  bag: <><path d="M5 7h14l1 14H4L5 7Z" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12 4 4L19 6" />,
};

export function Icon({ name, size = 21 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name] ?? PATHS.arrow}
    </svg>
  );
}

export function LineMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="5" fill="currentColor" />
      <path fill="white" d="M12 5C.7 5 .9 17 11.1 17.5c.7 0 .4 1.6.2 2.3C25.7 12.7 21.5 5 12 5Z" />
      <text x="12" y="13" textAnchor="middle" fontFamily="Arial,sans-serif" fontWeight="900" fontSize="4.9" fill="currentColor">LINE</text>
    </svg>
  );
}
