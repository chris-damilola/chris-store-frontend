import api from "./api";

export const getBusiness = async () => {
  const response = await api.get("/business");
  return response.data.data;
};
