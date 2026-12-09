/** Illustrated UI mocks rendered from src/mocks/*.html into responsive images. */
export const mocks = {
  calendar: { alt: 'Illustration of the SpalonSoft appointment calendar showing a day view with staff columns and colour-coded bookings', width: 1600, height: 1000, phone: false },
  pos: { alt: 'Illustration of the SpalonSoft checkout screen with services, a retail product, tax lines and split payment', width: 1600, height: 1000, phone: false },
  board: { alt: 'Illustration of the SpalonSoft Intelligent Action Board listing prioritised daily actions with estimated value', width: 1600, height: 1000, phone: false },
  booking: { alt: 'Illustration of a salon’s branded booking app on a phone showing services and available times', width: 720, height: 1280, phone: true },
} as const;
export type MockName = keyof typeof mocks;
