export class PackageValidationError extends Error {
  constructor(public readonly issue: string) {
    super(issue);
    this.name = 'PackageValidationError';
  }
}
