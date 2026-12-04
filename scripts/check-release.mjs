import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// Check the actual release files, including assets copied verbatim from public/.
async function checkDirectory(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (/^\.env(?:\.|$)/.test(entry.name)) {
            throw new Error("An environment file was included in the release.");
        }
        if (entry.isDirectory()) {
            await checkDirectory(path);
            continue;
        }
        const contents = await readFile(path, "latin1");
        if (/GOCSPX-[A-Za-z0-9_-]{16,}/.test(contents)) {
            throw new Error("A Google OAuth client secret was found in the release.");
        }
    }
}

await checkDirectory("dist");
