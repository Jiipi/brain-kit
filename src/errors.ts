export class BrainError extends Error {
  constructor(
    message: string,
    public readonly exitCode: number,
    public readonly detail?: unknown,
  ) {
    super(message);
    this.name = "BrainError";
  }
}
