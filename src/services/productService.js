import api from "./api";

export const getProducts = async (filters = {}) => {
  const cleanedFilters = Object.fromEntries(
    Object.entries(filters).filter(
      ([key, value]) => value !== "" && value !== null && value !== undefined,
    ),
  );

  const response = await api.get("/products", {
    params: cleanedFilters,
  });

  return response.data;
};

export const getSingleProduct = async (id) => {
  const response = await api.get(`/products/${id}`);

  return response.data.data;
};
