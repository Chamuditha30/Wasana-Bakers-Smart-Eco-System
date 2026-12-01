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


//create online order
export const createOnlineOrder = async (branchSlug, orderData) => {
  //send request
  const response = await api.post(
    `/order/create/online/${branchSlug}`,
    orderData,
  );

  return response.data.data;
};

//track order using order reference
export const trackOrderByRef = async (orderRef) => {
  //send request
  const response = await api.post("/order/track", {
    orderRef: orderRef.trim().toUpperCase(),
  });

  return response.data.data;
};
