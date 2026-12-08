import { execSync } from "node:child_process";

const env = {
  ...process.env,
  CAPACITOR_BUILD: "true",
  NEXT_PUBLIC_API_URL:
    process.env.NEXT_PUBLIC_API_URL || "https://belajarjepang.id/api/v1",
  NODE_OPTIONS: "--max-old-space-size=1024",
};

console.log("=== Building NihongoMaster Static Mobile Bundle (frontend/out/) ===");
execSync("npx next build", { stdio: "inherit", env });
console.log("=== Selesai! Folder frontend/out/ siap untuk npx cap sync ===");
