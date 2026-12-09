export interface RecoveryInput {
  staff: number;
  appointments: number;
  ticket: number;
  noShowRate: number;
  recoveryRate: number;
}
export function estimateRecovery(i: RecoveryInput): { lostMonthly: number; recoveredMonthly: number; recoveredAnnual: number };
