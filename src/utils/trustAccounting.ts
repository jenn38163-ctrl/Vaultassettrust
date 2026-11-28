export interface IncomeEntry {
  amount: number;
  date: string; // YYYY-MM-DD
  isAccrued: boolean;
  addedToPrincipalByTerms: boolean;
}

export interface TrustInfo {
  isRevocablePortionGreaterThan5Percent: boolean;
  revocablePortionRatio: number; // e.g., 0.1 for 10%
}

/**
 * Calculates undistributed income based on NRS 164.820.
 * Undistributed income is net income received before the date on which an income interest ends.
 * Excludes accrued items or items added to principal by trust terms.
 * Handles the exception where >5% revocable power causes income to be added to principal.
 */
export function calculateUndistributedIncome(
  entries: IncomeEntry[],
  endDate: string,
  trustInfo: TrustInfo
): { payout: number; addedToPrincipal: number } {
  const endDateObj = new Date(endDate);

  // 1. Filter entries received before the endDate
  // Exclude accrued entries and entries added to principal by trust terms
  const eligibleEntries = entries.filter((entry) => {
    const entryDate = new Date(entry.date);
    return (
      entryDate < endDateObj &&
      !entry.isAccrued &&
      !entry.addedToPrincipalByTerms
    );
  });

  // 2. Sum eligible net income
  const totalNetIncome = eligibleEntries.reduce(
    (sum, entry) => sum + entry.amount,
    0
  );

  // 3. Apply NRS 164.820 exception:
  // If trustee has power to revoke >5% of the trust immediately before termination,
  // undistributed income from that portion is added to principal.
  if (trustInfo.isRevocablePortionGreaterThan5Percent) {
    const incomeFromRevocablePortion =
      totalNetIncome * trustInfo.revocablePortionRatio;
    return {
      payout: totalNetIncome - incomeFromRevocablePortion,
      addedToPrincipal: incomeFromRevocablePortion,
    };
  }

  // Otherwise, payout all net income to mandatory income beneficiary
  return { payout: totalNetIncome, addedToPrincipal: 0 };
}
