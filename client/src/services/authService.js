import { api } from "../api/axios";

//change user password
export const changeUserPassword = async (data) => {
  const response = await api.post("/user/change-password", data);
  return response.data.data;
};
