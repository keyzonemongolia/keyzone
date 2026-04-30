export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const getLoginUrl = (returnPath?: string) => {
  if (returnPath && returnPath !== "/") {
    localStorage.setItem("keyzone_return_path", returnPath);
  }
  return "/login";
};
