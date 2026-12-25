if (process.env.VERCEL_ENV === "production") {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquante.");
  const result = require("node:child_process").spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {stdio:"inherit", env:process.env});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
