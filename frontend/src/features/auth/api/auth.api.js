import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/auth',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token to all outgoing requests automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const registerUser = async (name, email, password) => {
  const response = await api.post('/register', { name, email, password });
  return response.data; // { message, token, user }
};

export const loginUser = async (email, password) => {
  const response = await api.post('/login', { email, password });
  return response.data; // { message, token, user }
};

export const logoutUser = async () => {
  const response = await api.post('/logout');
  return response.data; // { message }
};

export const getUserProfile = async () => {
  const response = await api.get('/profile');
  return response.data; // { message, user }
};

export default api;
