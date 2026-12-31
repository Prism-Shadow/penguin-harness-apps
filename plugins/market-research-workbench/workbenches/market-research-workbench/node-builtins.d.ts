// Minimal Node built-in declarations so the workbench type-checks cleanly both inside
// penguin-harness-apps (with @types/node) and when loaded by a PenguinHarness host
// (which compiles workbenches without @types/node).

type Bytes = Uint8Array & { toString(encoding?: string): string };

declare module "node:fs/promises" {
  export function mkdir(
    path: string,
    options?: { recursive?: boolean },
  ): Promise<string | undefined>;
  export function readFile(path: string): Promise<Bytes>;
  export function readFile(path: string, encoding: "utf8"): Promise<string>;
  export function rm(
    path: string,
    options?: { recursive?: boolean; force?: boolean },
  ): Promise<void>;
  export function stat(path: string): Promise<{
    isFile(): boolean;
    isDirectory(): boolean;
    size: number;
    mtimeMs: number;
  }>;
  export function writeFile(
    path: string,
    data: string | Uint8Array,
    options?: { flag?: string },
  ): Promise<void>;
  export function rename(oldPath: string, newPath: string): Promise<void>;
}

declare module "node:path" {
  type PathLike = {
    join(...parts: string[]): string;
    resolve(...parts: string[]): string;
    dirname(path: string): string;
    basename(path: string, extension?: string): string;
    extname(path: string): string;
    relative(from: string, to: string): string;
    isAbsolute(path: string): boolean;
    readonly sep: string;
  };
  const path: PathLike & { readonly posix: PathLike };
  export default path;
}

declare module "node:crypto" {
  export function randomUUID(): string;
}

declare module "node:url" {
  export function fileURLToPath(url: string): string;
}
