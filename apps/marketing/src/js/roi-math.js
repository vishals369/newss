/**
 * Recovered revenue estimate for the ROI calculator. Pure so it can be unit tested.
 * monthly appointments = staff × appointments per week × 52 ÷ 12
 * @param {{ staff: number, appointments: number, ticket: number, noShowRate: number, recoveryRate: number }} i
 */
export function estimateRecovery(i) {
  const monthlyAppointments = (i.staff * i.appointments * 52) / 12;
  const lostMonthly = monthlyAppointments * (i.noShowRate / 100) * i.ticket;
  const recoveredMonthly = lostMonthly * (i.recoveryRate / 100);
  return { lostMonthly, recoveredMonthly, recoveredAnnual: recoveredMonthly * 12 };
}
