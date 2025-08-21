import axios from 'axios';

const api = axios.create({
  // Usar proxy do Vite: deixe baseURL como '/api'
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
});

// Anexa token JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh automático quando 401
api.interceptors.response.use(
  r => r,
  async error => {
    const { response, config } = error || {};
    if (response && response.status === 401 && !config.__isRetryRequest) {
      try {
        const rr = await api.post('/auth/refresh');
        const newToken = rr.data?.access_token;
        if (newToken) {
          localStorage.setItem('token', newToken);
          config.__isRetryRequest = true;
          config.headers.Authorization = `Bearer ${newToken}`;
          return api.request(config);
        }
      } catch (e) {
        // Falhou o refresh → volta pro login
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
