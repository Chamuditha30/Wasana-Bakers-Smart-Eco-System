import { api } from "../api/axios";

//get all branches
export const getAllBranches = async () => {
  const response = await api.get("/branch");

  return response.data.data;
};

//get branch by id
export const getBranchById = async (branchId) => {
  const response = await api.get(`/branch/${branchId}`);

  return response.data.data;
};

//get public branch by slug
export const getBranchBySlug = async (branchSlug) => {
  const response = await api.get(
    `/branch/public/${branchSlug}`,
  );

  return response.data.data;
};
