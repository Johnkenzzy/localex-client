import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: false, // if using cookies for auth
});

export default API;
