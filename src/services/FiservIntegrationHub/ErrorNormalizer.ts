export class ErrorNormalizer {
  normalizeError(error: any): Error {
    // We could do advanced mapping based on Fiserv's error models
    return new Error(error.message || 'Unknown Fiserv API Error');
  }
}
