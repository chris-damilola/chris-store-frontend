import api from "./api";

// Create a customer order
export const createOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);

  return response.data;
};

// Get all orders (Admin)
export const getAllOrders = async (params = {}) => {
  const response = await api.get("/orders", { params });

  return response.data;
};

// Get a single order (Admin)
export const getSingleOrder = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);

  return response.data;
};

// Update order status (Admin)
export const updateOrderStatus = async (orderId, status) => {
  const response = await api.patch(`/orders/${orderId}/status`, {
    status,
  });

  return response.data;
};

// Update payment status (Admin)
export const updatePaymentStatus = async (orderId, paymentStatus) => {
  const response = await api.patch(`/orders/${orderId}/payment`, {
    paymentStatus,
  });

  return response.data;
};

// Confirm an order (Admin)
export const confirmOrder = async (orderId) => {
  const response = await api.patch(`/orders/${orderId}/confirm`);

  return response.data;
};

// Cancel an order (Admin)
export const cancelOrder = async (orderId) => {
  const response = await api.patch(`/orders/${orderId}/cancel`);

  return response.data;
};
