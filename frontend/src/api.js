import axios from 'axios';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || '') + '/api'
});


api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token');

  if (t) 
{
    c.headers.Authorization = `Bearer ${t}`;
  }

  return c;
});



export const errMsg = (e) =>  e.response?.data?.message || 'Cannot reach the server. Check your connection.';



export default api;