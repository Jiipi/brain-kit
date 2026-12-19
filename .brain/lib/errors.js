export class BrainError extends Error {
    exitCode;
    detail;
    constructor(message, exitCode, detail) {
        super(message);
        this.exitCode = exitCode;
        this.detail = detail;
        this.name = "BrainError";
    }
}
//# sourceMappingURL=errors.js.map