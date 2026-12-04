import { api } from "../api/axios";

//create pos order
export const createPosOrder = async (saleData) => {
  //send request
  const response = await api.post("/order/create/pos", {
    ...saleData,
    paymentMethod: "cash",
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
export const updateOrderStatus = async (id, orderStatus) => {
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
