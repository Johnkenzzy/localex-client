import API from "../../api/axios";

export const updateProfile = async (payload) => {
  const { data } = await API.patch("/users", payload);
  return data.data;
};