import crypto from "node:crypto";

const password = process.argv[2]?.trim();

if (!password) {
  console.error(
    'Usage: npm run admin:hash -- "your-password"\nExample: npm run admin:hash -- "Sup3rSecure!"\n',
  );
  process.exit(1);
}

const hash = crypto.createHash("sha256").update(password).digest("hex");
console.log(hash);
