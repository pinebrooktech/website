// Module hooks that let a unit test import the app's own TypeScript as it is: "@/lib/x" resolves under src/ and an
// extensionless import gets its .ts. Node strips the types. Only pure modules can be loaded this way (nothing that needs
// Next, the database or "server-only"), which is what the scoring engine and the catalogue are.
import { existsSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC = resolvePath(dirname(fileURLToPath(import.meta.url)), "../../src");

function withExtension(path) {
  for (const candidate of [path, `${path}.ts`, `${path}.tsx`, `${path}/index.ts`]) {
    if (existsSync(candidate) && !candidate.endsWith("/") && /\.tsx?$/.test(candidate)) return pathToFileURL(candidate).href;
  }
  return null;
}

export async function resolve(specifier, context, next) {
  // "server-only" throws outside Next's server bundle; in a unit test the module under test is the server code.
  if (specifier === "server-only") return { url: "data:text/javascript,export {}", shortCircuit: true };
  if (specifier.startsWith("@/")) {
    const found = withExtension(resolvePath(SRC, specifier.slice(2)));
    if (found) return next(found, context);
  } else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !/\.\w+$/.test(specifier)) {
    const found = withExtension(resolvePath(dirname(fileURLToPath(context.parentURL)), specifier));
    if (found) return next(found, context);
  }
  return next(specifier, context);
}
