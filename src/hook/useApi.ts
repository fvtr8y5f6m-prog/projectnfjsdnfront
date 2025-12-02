import axios from "axios";

const useApi = () => {
  const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
  });

  return { api };
};

export default useApi;
