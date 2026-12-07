import axios from 'axios';
import { getToken, setToken, clearToken } from './session';

const API_URL = 'https://www.samethome.com/admin/api/logiciel';
const TIMEOUT = 10000; // 10 seconds

// Log in and remember the token. Returns the user.
export const loginUser = async (credentials) => {
  clearToken();
  const { data } = await axios.post(`${API_URL}/login`, credentials, { timeout: TIMEOUT });
  setToken(data.token);
  return data.user;
};

export const logoutUser = () => clearToken();

// Get the logged-in user, or null if nobody is logged in
export const getCurrentUser = async () => {
  if (!getToken()) return null;
  const { data } = await axios.get(`${API_URL}/me`, { timeout: TIMEOUT });
  return data;
};
