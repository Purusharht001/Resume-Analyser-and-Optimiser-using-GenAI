import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/interview',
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

export const generateReport = async (formData) => {
  const response = await api.post('/generate', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data; // { message, report }
};

export const getReports = async () => {
  const response = await api.get('/');
  return response.data; // { reports }
};

export const getReportById = async (id) => {
  const response = await api.get(`/${id}`);
  return response.data; // { report }
};

export const downloadResumePdfByReportId = async (id) => {
  const response = await api.post(`/resume/pdf/${id}`, null, {
    responseType: 'blob',
  });
  return response.data; // binary PDF blob
};

// Resume direct API instance (baseURL at /api/resume)
const resumeApi = axios.create({
  baseURL: 'http://localhost:5000/api/resume',
});

resumeApi.interceptors.request.use(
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

export const generateResumeDirect = async (formData) => {
  const response = await resumeApi.post('/generate', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    responseType: 'blob',
  });
  return response.data; // binary PDF blob
};

export default api;


