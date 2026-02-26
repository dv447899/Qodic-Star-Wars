import { storage } from "../utils/storage";

const ACCESS = "accessToken";
const REFRESH = "refreshToken";

const createToken = (seconds) => {
  const payload = {
    user: "demoUser",
    exp: Math.floor(Date.now() / 1000) + seconds,
  };

  return btoa(JSON.stringify(payload));
};

export const login = async (username, password) => {
  if (username === "admin" && password === "admin") {
    storage.set(ACCESS, createToken(60));
    storage.set(REFRESH, createToken(300));
    return true;
  }
  return false;
};

export const logout = () => {
  storage.remove(ACCESS);
  storage.remove(REFRESH);
};

export const getAccessToken = () => storage.get(ACCESS);

export const refreshAccessToken = () => {
  const token = createToken(60);
  storage.set(ACCESS, token);
  return token;
};
