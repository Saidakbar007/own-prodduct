const P = {
  today: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  prog: 'M5 20v-6M12 20V9M19 20V4',
  know: 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M18.600 7a2.600 2.600 0 1 1-5.200 0a2.600 2.600 0 1 1 5.200 0M10.600 17a2.600 2.600 0 1 1-5.200 0a2.600 2.600 0 1 1 5.200 0',
  back: 'M15 5l-7 7 7 7',
  x: 'M6 6l12 12M18 6L6 18',
  next: 'M9 5l7 7-7 7',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  clock: 'M20.500 12a8.500 8.500 0 1 1-17 0a8.500 8.500 0 1 1 17 0M12 7v5l3 2',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  warn: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  search: 'M17.500 11a6.500 6.500 0 1 1-13 0a6.500 6.500 0 1 1 13 0M16 16l4.500 4.500',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  gym: 'M8 12h8M8 6v12M16 6v12M4.500 8.500v7M19.500 8.500v7M2 12h2.500M19.500 12H22',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  sleep: 'M19 14.500A8 8 0 1 1 9.500 5a6.500 6.500 0 0 0 9.500 9.500z',
  food: 'M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 12.500V21M17 21v-7h-2.500c0-6 1-10 2.500-11z',
  shield: 'M12 3l7.500 3v6c0 4.500-3 7.500-7.500 9-4.500-1.500-7.500-4.500-7.500-9V6z',
  ret: 'M4 5v5h5M4.500 10A8 8 0 1 1 4 13.500',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5',
  bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
  star: 'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z',
  phone: 'M8 3h8a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 16 21H8a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 8 3zM11 18h2',
} as const;
export type IconName = keyof typeof P;

export function Icon({ n, s = 22, w = 1.9 }: { n: IconName; s?: number; w?: number }) {
  return (
    <svg className="icon" aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={P[n]} /></svg>
  );
}
