import api from "./api";
export const loginUser = (data) => {
  return api.post("/users/login", data);
};

export const signupUser = (data) => {
  return api.post("/users", data);
};