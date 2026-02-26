import { jwtDecode } from "jwt-decode";
import { getAccessToken, refreshAccessToken } from "./authServices";

export const getValidToken = () => {
  const token = getAccessToken();
  if (!token) return null;

  try {
    const { exp } = jwtDecode(token);
    if (exp && Date.now() >= exp * 1000) {
      return refreshAccessToken();
    }
  } catch {
    // Custom token format (not a real JWT); treat as valid and use as-is
  }

  return token;
};
