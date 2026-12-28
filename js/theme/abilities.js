// Line icons for the two skills of every explorer, 24 x 24 around 0,0. They take the text colour.
const heart = 'M-3 8L-10 1A4.200 4.200 0 0 1 -3 -5A4.200 4.200 0 0 1 4 1Z';
export const ABILITY_ICONS = {
  surveyor: ['M-9 -9V9M-2 -9V-5M-2 5V9M-6 0H9M5 -4L9 0L5 4', 'M-9 -9H3V3H-9ZM-3 6V9H9V-3H6'],
  gambler: ['M8 -3A8.500 8.500 0 1 0 8 4M9 -9V-3H3', 'M-10 -3H-1V6H-10ZM2 -7H11V2H2ZM-5.500 1.500h.1M6.500 -2.500h.1'],
  diver: ['M-10 7Q-9 -8 0 -8T9 4M5 1L9 5L12 0M-3 4a3 3 0 1 0 6 0a3 3 0 1 0 -6 0', 'M-10 -6L-4 0L-10 6M-3 -6L3 0L-3 6M9 -3V3M6 0H12'],
  bellringer: ['M-8 -5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M2 -5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M-10 8Q-10 1 -5 1T0 8Q0 1 5 1T10 8', 'M0 -10L8 -7V0Q8 7 0 10Q-8 7 -8 0V-7ZM-4 0L-1 3L4 -3'],
  stoker: [`${heart}M9 -10V-4M6 -7H12`, `${heart}M9 3V-8M6 -5L9 -8L12 -5`],
  tinker: ['M-11 -4H-5V3H-11ZM-3 -4H3V3H-3ZM5 -4H11V3H5Z', 'M-9 -9V-3M-9 3V9M-4 0H3M0 -3L3 0L0 3M9 -4V4M6 0H12'],
};
