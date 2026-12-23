const invalid = (message) => Object.assign(new Error(message), { status: 400 });
const transitions = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
function validateItems(items) {
  if (!Array.isArray(items) || !items.length || items.length > 50)
    throw invalid("Select 1–50 products.");
  const quantities = new Map();
  for (const item of items) {
    if (
      typeof item?.product !== "string" ||
      !/^[a-f0-9]{24}$/i.test(item.product) ||
      !Number.isInteger(item.qty) ||
      item.qty < 1 ||
      item.qty > 99
    )
      throw invalid("Invalid product or quantity.");
    quantities.set(
      item.product,
      (quantities.get(item.product) || 0) + item.qty,
    );
  }
  if ([...quantities.values()].some((q) => q > 99))
    throw invalid("Quantity exceeds limit.");
  return quantities;
}
function calculateOrder(quantities, products) {
  const orderItems = [...quantities].map(([id, qty]) => {
    const product = products.find((p) => String(p._id) === id);
    if (
      !product ||
      !Number.isFinite(product.price) ||
      product.price < 0 ||
      product.countInStock < qty
    )
      throw invalid("A product is unavailable or exceeds available stock.");
    return {
      product: id,
      name: product.title,
      qty,
      price: Math.round(product.price * 100) / 100,
    };
  });
  const cents = orderItems.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.qty,
    0,
  );
  const tax = Math.round(cents * 0.1);
  return {
    orderItems,
    itemsPrice: cents / 100,
    taxPrice: tax / 100,
    shippingPrice: 0,
    totalPrice: (cents + tax) / 100,
  };
}
function validateShipping(address) {
  const result = {};
  for (const field of ["address", "city", "postalCode", "country"]) {
    if (
      typeof address?.[field] !== "string" ||
      !address[field].trim() ||
      address[field].length > 200
    )
      throw invalid("Complete the shipping address.");
    result[field] = address[field].trim();
  }
  return result;
}
function canView(order, user) {
  return (
    user.role === "admin" ||
    String(order.user?._id || order.user) === String(user._id)
  );
}
function canTransition(from, to) {
  return (transitions[from] || []).includes(to);
}
module.exports = {
  validateItems,
  calculateOrder,
  validateShipping,
  canView,
  canTransition,
};
