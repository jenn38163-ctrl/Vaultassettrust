/**
 * GS1 GIAI (Global Individual Asset Identifier) Validation Logic
 * Format: urn:epc:id:giai:CompanyPrefix.AssetReference
 */

export interface GiaiValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateGiai = (giai: string): GiaiValidationResult => {
  const errors: string[] = [];
  
  if (!giai) {
    return { isValid: false, errors: ["GIAI identifier is required."] };
  }

  if (!giai.startsWith('urn:epc:id:giai:')) {
    errors.push("Invalid URN syntax (must start with urn:epc:id:giai:).");
  }

  const remainder = giai.replace('urn:epc:id:giai:', '');
  const dotIndex = remainder.indexOf('.');

  if (dotIndex === -1) {
    errors.push("Invalid format: missing dot separator between Company Prefix and Asset Reference.");
  } else {
    const cp = remainder.substring(0, dotIndex);
    const ar = remainder.substring(dotIndex + 1);

    if (!cp || cp.length < 6 || cp.length > 12) {
      errors.push("Invalid Company Prefix (standard GS1 prefix is 6-12 digits).");
    }
    if (!/^\d+$/.test(cp)) {
      errors.push("Company Prefix must contain only digits.");
    }

    if (!ar || ar.length < 1) {
      errors.push("Asset Reference is required.");
    }
    if (!/^\d+$/.test(ar)) {
      errors.push("Asset Reference must contain only digits.");
    }
    
    // Most GIAIs in this system use 10-digit asset references
    if (ar.length !== 10) {
      // We'll treat it as a warning or error depending on strictness
      // The user asked for specific GS1 format violation tooltips
      errors.push("Standard GIAI Asset Reference should be 10 digits.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
