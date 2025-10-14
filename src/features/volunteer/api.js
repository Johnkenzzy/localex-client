// src/features/volunteer/api
import API from "../../api/axios";

// --- API Functions ---

// Create new volunteer
export const createVolunteer = async (payload) => {
  const { data } = await API.post("/volunteers", payload);
  return data.data;
};

// Get all volunteers (with filters/pagination)
export const getAllVolunteers = async (params = {}) => {
  const { data } = await API.get("/volunteers", { params });
  return data;
};

// Get single volunteer by ID
export const getVolunteerById = async (id) => {
  const { data } = await API.get(`/volunteers/${id}`);
  return data.data;
};

// Update volunteer status
export const updateVolunteerStatus = async (id, payload) => {
  const { data } = await API.patch(`/volunteers/${id}`, payload);
  return data.data;
};

// Cancel (soft delete) volunteer
export const cancelVolunteer = async (id) => {
  const { data } = await API.delete(`/volunteers/${id}`);
  return data;
};
