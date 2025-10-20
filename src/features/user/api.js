import API from "../../api/axios";

export const updateProfile = async (payload) => {
  const { data } = await API.patch("/users", payload);
  return data.data;
};

export const getUploadSignature = async () => {
  const { data } = await API.get("users/cloudinary/signature");
  return data;
};

export const getUserById = async (id) => {
  const { data } = await API.get(`users/${id}`);
  return data;
};