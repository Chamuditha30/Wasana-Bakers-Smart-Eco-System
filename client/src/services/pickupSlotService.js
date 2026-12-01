import { api } from "../api/axios";

//get available pickup slots by date for customer
export const getPublicPickupSlotsByDate = async (
  branchSlug,
  date,
) => {
  //send request
  const response = await api.get(
    `/pickup-slot/public/${branchSlug}/date/${date}`,
  );

  return response.data.data;
};