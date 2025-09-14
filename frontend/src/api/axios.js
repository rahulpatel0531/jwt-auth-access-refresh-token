import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // send cookies with requests if backend uses them
});

let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

// optional callback to notify app when refresh fails (-> logout)
let onAuthFailure = null;
export const setOnAuthFailure = (fn) => {
  onAuthFailure = fn;
};

// queue for requests while refresh is in progress
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
};

// add Authorization header from the in-memory accessToken
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config; // <-- must always return config
  },
  (error) => Promise.reject(error)
);

// response interceptor handles 401 -> try refresh -> retry original request
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // if no response or not 401, forward the error
    if (!error.response || error.response.status !== 401) {
      return Promise.reject(error);
    }

    // prevent infinite loop
    if (originalRequest._retry) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;

    if (isRefreshing) {
      // wait until refresh finishes
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers["Authorization"] = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    isRefreshing = true;

    try {
      // call refresh endpoint (server should read httpOnly refresh cookie)
      const res = await api.post("/refresh"); // adjust path if your backend uses /auth/refresh
      const newToken = res.data?.accessToken || res.data?.token;
      if (!newToken) throw new Error("No access token in refresh response");

      // update local token
      setAccessToken(newToken);

      processQueue(null, newToken);

      // retry original request with new token
      originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
      return api(originalRequest);

    } catch (err) {
      processQueue(err, null);
      // notify app e.g. to run logout
      if (typeof onAuthFailure === "function") onAuthFailure();
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
