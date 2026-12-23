require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category");
async function seed() {
  const url = new URL(process.env.MONGO_URI || "");
  if (
    url.protocol !== "mongodb:" ||
    !["127.0.0.1", "localhost"].includes(url.hostname) ||
    url.pathname !== "/novacart_demo"
  )
    throw new Error("Seed only a local novacart_demo database.");
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 12 || Buffer.byteLength(password) > 72)
    throw new Error("Set a unique SEED_ADMIN_PASSWORD (12–72 bytes).");
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  const categories = [];
  for (const name of ["Tech & audio", "Everyday carry", "Home & workspace"]) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    categories.push(
      await Category.findOneAndUpdate(
        { slug },
        { $setOnInsert: { name, slug } },
        { upsert: true, new: true },
      ),
    );
  }
  for (const [title, price, index, countInStock] of [
    ["Studio Wireless Headphones", 129, 0, 24],
    ["Transit Daypack", 79, 1, 18],
    ["Flow Stainless Bottle", 35, 1, 32],
    ["Arc Desk Lamp", 89, 2, 7],
    ["Everyday Ceramic Mug", 24, 2, 38],
    ["Form Wireless Keyboard", 109, 0, 5],
  ]) {
    if (!(await Product.exists({ title })))
      await Product.create({
        title,
        price,
        category: categories[index]._id,
        countInStock,
        description: "Synthetic sample product.",
      });
  }
  if (!(await User.exists({ email: "admin@novacart.local" })))
    await User.create({
      name: "Local admin",
      email: "admin@novacart.local",
      password,
      role: "admin",
    });
  console.log("Local sample catalogue created; existing records preserved.");
}
seed()
  .catch(() => {
    console.error(
      "Seed failed. Check local database and private seed configuration.",
    );
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
