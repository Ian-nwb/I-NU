/** Where the real packages lie, for the scripts that compare our small ones with them. Without them, there is nothing to compare. */
const NEEDS = {
  EXPRESS: 'argon2 bcryptjs cookie-parser cors eventsource express express-rate-limit express-session helmet jsonwebtoken mingo mongoose morgan multer path-to-regexp pino socket.io socket.io-client supertest ws zod',
  FIREBASE: 'firebase',
};
export function home(name: keyof typeof NEEDS): string {
  const at = process.env[name];
  if (at) return at;
  console.log(`skip: the real packages are missing. Put them into a folder of their own, and say where it is:
  mkdir ../real && cd ../real && npm init -y && npm install ${NEEDS[name]}
  ${name}=$PWD   and then the same command once more`);
  process.exit(0);
}
