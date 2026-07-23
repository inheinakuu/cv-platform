export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export class VersionConflictError extends ApiError {
  constructor() {
    super(409, 'This record was changed elsewhere. Please reload and try again.');
  }
}
