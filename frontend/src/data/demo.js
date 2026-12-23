export const categories = [
  { _id: "c1", name: "Tech & audio", slug: "tech" },
  { _id: "c2", name: "Everyday carry", slug: "carry" },
  { _id: "c3", name: "Home & workspace", slug: "home" },
];
export const products = [
  {
    _id: "p1",
    title: "Studio Wireless Headphones",
    category: categories[0],
    price: 129,
    description:
      "Immersive sound and a comfortable over-ear fit for your everyday listening.",
    countInStock: 24,
    ratings: 4.8,
    numReviews: 12,
    art: 0,
  },
  {
    _id: "p2",
    title: "Transit Daypack",
    category: categories[1],
    price: 79,
    description:
      "A lightweight everyday backpack with thoughtful organization and a clean silhouette.",
    countInStock: 18,
    ratings: 4.6,
    numReviews: 8,
    art: 1,
  },
  {
    _id: "p3",
    title: "Flow Stainless Bottle",
    category: categories[1],
    price: 35,
    description:
      "A durable reusable bottle for busy days, with a sleek stainless steel finish.",
    countInStock: 32,
    ratings: 4.7,
    numReviews: 15,
    art: 2,
  },
  {
    _id: "p4",
    title: "Arc Desk Lamp",
    category: categories[2],
    price: 89,
    description:
      "Minimal desk lighting that brings a calm focus to your workspace.",
    countInStock: 7,
    ratings: 4.5,
    numReviews: 6,
    art: 3,
  },
  {
    _id: "p5",
    title: "Everyday Ceramic Mug",
    category: categories[2],
    price: 24,
    description:
      "A comfortable handle, matte ceramic finish and generous capacity.",
    countInStock: 38,
    ratings: 4.9,
    numReviews: 11,
    art: 4,
  },
  {
    _id: "p6",
    title: "Form Wireless Keyboard",
    category: categories[0],
    price: 109,
    description:
      "A compact keyboard designed for modern workspaces and comfortable typing.",
    countInStock: 5,
    ratings: 4.6,
    numReviews: 9,
    art: 5,
  },
].map((p, i) => ({
  ...p,
  images: [],
  createdAt: new Date(Date.UTC(2026, 0, 10 + i)).toISOString(),
}));
const states = [
  "delivered",
  "delivered",
  "shipped",
  "processing",
  "pending",
  "delivered",
  "processing",
  "cancelled",
];
export const sampleOrders = states.map((status, i) => {
  const p = products[i % products.length],
    qty = (i % 3) + 1,
    subtotal = p.price * qty;
  return {
    _id: "DEMO-" + String(1001 + i),
    user: { name: "Sample customer " + (i + 1) },
    orderItems: [{ product: p._id, name: p.title, qty, price: p.price }],
    itemsPrice: subtotal,
    taxPrice: Math.round(subtotal * 10) / 100,
    shippingPrice: 0,
    totalPrice: Math.round(subtotal * 110) / 100,
    status,
    createdAt: new Date(Date.UTC(2026, 0, 12 + i)).toISOString(),
    paymentMethod: "demo",
  };
});
