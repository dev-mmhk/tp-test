import axios, { AxiosInstance } from "axios";

// custom headers and config can be added here
export const TrueParserApi: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_API_URL,
    timeout: 5000,
    headers: {
        "Content-Type": "application/json"
    }
});
