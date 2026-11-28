import { SecurityInterest } from '../types';

/**
 * Logic based on U.C.C. Article 9: Secured Transactions.
 * Focuses on attachment, perfection, and enforcement of security interests.
 */

export function isPerfected(interests: SecurityInterest[]): boolean {
  return interests.some(si => si.status === 'PERFECTED');
}

export function canEnforceSecurityInterest(interest: SecurityInterest): boolean {
  // Logic based on Article 9: attachment + perfection
  // A security interest must be perfected to be enforceable against third parties.
  return interest.status === 'PERFECTED';
}
