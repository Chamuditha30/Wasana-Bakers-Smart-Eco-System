import { api } from "../api/axios";

//create expense
export const createExpense = async (data) => {
  const response = await api.post("/expense/create", data);

  return response.data.data;
};

//get all expenses with filters
export const getAllExpenses = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([key, value]) =>
        value !== "" &&
        value !== undefined &&
        value !== null,
    ),
  );

  const response = await api.get("/expense", {
    params,
  });

  return response.data.data;
};

//get expense by id
export const getExpenseById = async (id) => {
  const response = await api.get(`/expense/${id}`);

  return response.data.data;
};

//update expense
export const updateExpense = async (id, data) => {
  const response = await api.put(
    `/expense/update/${id}`,
    data,
  );

  return response.data.data;
};

//delete expense
export const deleteExpense = async (id) => {
  const response = await api.delete(`/expense/delete/${id}`);

  return response.data.data;
};
