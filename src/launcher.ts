// Tiny entry point for the `superpowers-mcp` bin. Its only job is to turn on Node's
// on-disk compile cache *before* the large server bundle is loaded (the cache only
// applies to modules required after it is enabled), so repeat startups skip V8
// compilation. Node < 22.1 has no such API; failure is always non-fatal.
import * as nodeModule from "module";

try {
    (nodeModule as unknown as { enableCompileCache?: () => unknown }).enableCompileCache?.();
} catch {
    // Read-only/unwritable cache dir etc. — run without the cache.
}

require("./server-main.js");
