// Minimal Node built-in declarations for standalone workbench compilation without @types/node.
declare module "node:child_process" {
  export type ChildProcess = {
    unref(): void;
    on(event: "error", listener: (error: Error) => void): void;
  };
  export function spawn(
    command: string,
    args: readonly string[],
    options?: {
      stdio?: "ignore";
      detached?: boolean;
    },
  ): ChildProcess;
}

declare module "node:fs/promises" {
  export function readFile(path: string): Promise<Uint8Array>;
}

declare module "node:http" {
  export type IncomingMessage = {
    url?: string;
    method?: string;
  };
  export type ServerResponse = {
    writeHead(statusCode: number, headers?: Record<string, string>): void;
    end(data?: string | Uint8Array): void;
  };
  export type AddressInfo = {
    port: number;
  };
  export type Server = {
    listen(port: number, host: string, listeningListener?: () => void): Server;
    address(): AddressInfo | string | null;
    close(callback?: (err?: Error) => void): Server;
    on(event: "error", listener: (err: Error) => void): Server;
  };
  export function createServer(
    requestListener: (req: IncomingMessage, res: ServerResponse) => void,
  ): Server;
}

declare module "node:path" {
  export function dirname(p: string): string;
  export function resolve(...parts: string[]): string;
  export function join(...parts: string[]): string;
}

declare module "node:url" {
  export function fileURLToPath(url: string): string;
}
