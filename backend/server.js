require("dotenv").config();
const { createApp } = require("./app");
const connectDB = require("./config/db");
async function start() {
  if (
    !process.env.MONGO_URI ||
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32
  )
    throw new Error(
      "Configure MONGO_URI and a JWT_SECRET of at least 32 characters.",
    );
  await connectDB();
  createApp({ clientUrl: process.env.CLIENT_URL }).listen(
    Number(process.env.PORT) || 5000,
    process.env.HOST || "127.0.0.1",
    () => console.log("NovaCart API running"),
  );
}
start().catch(() => {
  console.error(
    "Backend startup failed. Check private configuration and MongoDB availability.",
  );
  process.exit(1);
});
