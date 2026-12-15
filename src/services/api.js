import axios from 'axios';

const api = axios.create({
  // baseURL: 'http://localhost:3001', 
  baseURL: 'http://10.56.127.154:3001',  // CELULAR
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;