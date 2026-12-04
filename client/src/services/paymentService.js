import { api } from "../api/axios";

//get all payments
export const getAllPayments = async (filters) => {
  const response = await api.get("/payment", {
    params: filters,
  });

  return response.data.data;
};

//confirm payment
export const confirmPayment = async (id) => {
  const response = await api.put(`/payment/confirm/${id}`);

  return response.data.data;
};

//reject payment
export const rejectPayment = async (id) => {
  const response = await api.put(`/payment/reject/${id}`);

  return response.data.data;
};
