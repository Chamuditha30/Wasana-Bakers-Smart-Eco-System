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

