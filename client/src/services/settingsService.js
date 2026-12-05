import { api } from "../api/axios";

//get branch by id
export const getBranchById = async (branchId) => {
  //send request
  const response = await api.get(`/branch/${branchId}`);

  return response.data.data;
};

//update branch by id
export const updateBranchById = async (branchId, data) => {
  const response = await api.put(`/branch/update/${branchId}`, data);

  return response.data.data;
};

//update admin name
export const updateAdminProfile = async (id, data) => {
  const response = await api.put(`/user/update/${id}`, data);
  return response.data.data;
};

//change admin password
export const changeAdminPassword = async (data) => {
  const response = await api.post("/user/change-password", data);
  return response.data.data;
};

//get all staff profiles
export const getAllStaff = async () => {
  const response = await api.get("/user/");
  return response.data.data;
};

//create new staff
export const createStaff = async (staffData) => {
  const response = await api.post("/user/create", staffData);
  return response.data.data;
};

//update staff profile
export const updateStaff = async (id, data) => {
  const response = await api.put(`/user/update/${id}`, data);
  return response.data.data;
};

//reset staff password
export const resetStaffPassword = async (id) => {
  const response = await api.post(`/user/reset-password/${id}`);
  return response.data.data;
};

//activate staff account
export const activateStaff = async (id) => {
  const response = await api.put(`/user/activate/${id}`);
  return response.data;
};

//deactivate staff account
export const deactivateStaff = async (id) => {
  const response = await api.put(`/user/deactivate/${id}`);
  return response.data;
};
