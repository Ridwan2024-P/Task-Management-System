import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '') + '/api'
});


api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token');

  if (t) {
    c.headers.Authorization = `Bearer ${t}`;
  }

  return c;
});



api.interceptors.response.use(
  (res) => res,
  (err) => {
    const expired =
      err.response?.status === 401 &&
      err.config.url !== '/auth/login' &&
      localStorage.getItem('token');

    if (expired) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }

    return Promise.reject(err);
  }
);


export const errMsg = (e) => e.response?.data?.message || 'Cannot reach the server. Check your connection.';


export default api;