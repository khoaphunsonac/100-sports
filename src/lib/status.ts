export const STATUS = {
  'du-dinh': 'Dự định',
  'da-hen': 'Đã hẹn lịch',
  'da-choi': 'Đã chơi',
} as const;
export type Status = keyof typeof STATUS;
