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

//get branch by slug
export const getBranchBySlug = async (branchSlug) => {
  const branches = await getAllBranches();

  const branch = branches.find(
    (branch) => branch.slug === branchSlug,
  );

  if (!branch) {
    throw new Error("Branch not found");
  }

  return branch;
};
