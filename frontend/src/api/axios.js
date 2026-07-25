import axios from "axios";

// change this if your backend runs on a different port
const API_URL = "http://localhost:5000/api";

const api = axios.create({
    baseURL: API_URL
});

export default api;
