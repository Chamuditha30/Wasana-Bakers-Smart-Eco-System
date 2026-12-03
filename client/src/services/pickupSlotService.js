import { api } from "../api/axios";

//get available pickup slots by date for customer
export const getPublicPickupSlotsByDate = async (
  branchSlug,
  date,
) => {
  //send request
  const response = await api.get(
    `/pickup-slot/public/${branchSlug}`,
    {
      params: {
        startDate: date,
        endDate: date,
      },
    },
  );

  return response.data.data;
};

//create pickup slots for a date
export const createPickupSlotsService = async (date) => {
  const response = await api.post("/pickup-slot/create", {
    date,
  });

  return response.data;
};

//get pickup slots by date
export const getPickupSlotsByDateService = async (date) => {
  const response = await api.get("/pickup-slot", {
    params: {
      startDate: date,
      endDate: date,
    },
  });

  return response.data.data;
};

//deactivate pickup slot
export const deactivatePickupSlotService = async (id) => {
  const response = await api.put(`/pickup-slot/deactivate/${id}`);

  return response.data;
};

//activate pickup slot
export const activatePickupSlotService = async (id) => {
  const response = await api.put(`/pickup-slot/activate/${id}`);

  return response.data;
};
