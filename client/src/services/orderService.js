import { api } from "../api/axios";

//create pos order
export const createPosOrder = async (saleData) => {
  const response = await api.post("/order/create/pos", {
    ...saleData,
    paymentMethod: "cash",
  });

  return response.data.data;
};

//create online order
export const createOnlineOrder = async (
  branchSlug,
  orderData,
) => {
  const response = await api.post(
    `/order/create/online/${branchSlug}`,
    orderData,
  );

  return response.data.data;
};

//track order using order reference
export const trackOrderByRef = async (orderRef) => {
  const response = await api.post("/order/track", {
    orderRef: orderRef.trim().toUpperCase(),
  });

  return response.data.data;
};

//get all orders
export const getAllOrders = async (filters) => {
  const response = await api.get("/order", {
    params: filters,
  });

  return response.data.data;
};

//update order status
export const updateOrderStatus = async (
  id,
  orderStatus,
) => {
  const response = await api.put(`/order/update/${id}`, {
    orderStatus,
  });

  return response.data.data;
};

//cancel order
export const cancelOrder = async (id) => {
  const response = await api.put(`/order/cancel/${id}`);

  return response.data.data;
};
