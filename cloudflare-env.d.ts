declare module "cloudflare:workers" {
  export const env: { DB?: D1Database };
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T>(statements: D1PreparedStatement[]): Promise<T[]>;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T>(column?: string): Promise<T | null>;
  run<T>(): Promise<T>;
  all<T>(): Promise<{ results: T[] }>;
}

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}
