// Ensina ao TypeScript que o Request do Express pode ter userId,
// preenchido pelo middleware authenticate (middlewares/authenticate.ts).
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export {};
