import api from "../service/api";

interface UserRecord {
    name: string;
    email: string;
    password: string;
}

interface UserResponse {
    success: boolean;
    message?: string;
    data: {
        id: string;
        name: string;
        email: string;
    };
}

const createUser = async (userData: UserRecord): Promise<UserResponse> => {
    const response = await api.post<UserResponse>("/users/register", userData);
    return response.data;
}

const signInUser = async (userData: { email: string; password: string }): Promise<UserResponse> => {
    const response = await api.post<UserResponse>("/users/login", userData);
    return response.data;
}

const getCurrentUser = async (): Promise<UserResponse> => {
    const response = await api.get<UserResponse>("/users/me");
    return response.data;
}

const logoutUser = async (): Promise<void> => {
    await api.post("/users/logout");
}

export { createUser, getCurrentUser, logoutUser, signInUser };
