import axios from 'axios';
import { toast } from 'react-toastify';
import i18n from '../i18n';

const TOKEN_KEY = 'authToken';
const API_URL = 'https://www.samethome.com/admin/api/';
const LOGICIEL_API_URL = `${API_URL}logiciel/`;

export const SESSION_EXPIRED_EVENT = 'session-expired';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// For the few calls that use fetch instead of axios
export const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Send the token with every request to our own API, and only there
axios.interceptors.request.use((config) => {
  if (config.url?.startsWith(API_URL)) {
    config.headers.set(authHeaders());
  }
  return config;
});

// Return to the login page when the server no longer accepts the token.
// Product and category forms use the website backend: there, only show a message,
// so an open form is not lost and can be saved after logging in from another tab.
axios.interceptors.response.use(undefined, (error) => {
  const url = error.config?.url;
  if (error.response?.status === 401 && getToken()) {
    if (url?.startsWith(LOGICIEL_API_URL)) {
      clearToken();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    } else if (url?.startsWith(API_URL)) {
      error.message = i18n.t('session_expired');
      toast.error(error.message, { toastId: error.message, autoClose: false });
    }
  }
  return Promise.reject(error);
});
