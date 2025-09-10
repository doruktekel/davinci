import axios from "axios";
import type { Post } from "../../types/postTypes";

const API_URL = "https://jsonplaceholder.typicode.com";

export const postService = {
  // Get All Posts
  getAll: async (): Promise<Post[]> => {
    const response = await axios.get(`${API_URL}/posts`);
    return response.data;
  },

  // Get Post by ID
  getById: async (id: number): Promise<Post> => {
    const response = await axios.get(`${API_URL}/posts/${id}`);
    return response.data;
  },

  // Get Posts by User ID
  getByUserId: async (userId: number): Promise<Post[]> => {
    const response = await axios.get(`${API_URL}/posts?userId=${userId}`);
    return response.data;
  },

  // Create Post
  create: async (post: Omit<Post, "id">): Promise<Post> => {
    const response = await axios.post(`${API_URL}/posts`, post);
    return response.data;
  },

  // Update Post
  update: async (id: number, post: Partial<Post>): Promise<Post> => {
    const response = await axios.put(`${API_URL}/posts/${id}`, post);
    return response.data;
  },

  // Partial Update Post (PATCH)
  partialUpdate: async (id: number, post: Partial<Post>): Promise<Post> => {
    const response = await axios.patch(`${API_URL}/posts/${id}`, post);
    return response.data;
  },

  // Delete Post
  delete: async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/posts/${id}`);
  },
};
