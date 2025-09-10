import axios from "axios";
import type { User } from "../../types/userTypes";

const API_URL = "https://jsonplaceholder.typicode.com";

export const userService = {
  // Get All Users
  getAll: async (): Promise<User[]> => {
    const response = await axios.get(`${API_URL}/users`);
    return response.data;
  },

  // Get User by ID
  getById: async (id: number): Promise<User> => {
    const response = await axios.get(`${API_URL}/users/${id}`);
    return response.data;
  },

  // Create User
  create: async (user: Omit<User, "id">): Promise<User> => {
    const response = await axios.post(`${API_URL}/users`, user);
    return response.data;
  },

  // Update User
  update: async (id: number, user: Partial<User>): Promise<User> => {
    const response = await axios.put(`${API_URL}/users/${id}`, user);
    return response.data;
  },

  // Delete User
  delete: async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/users/${id}`);
  },
};
