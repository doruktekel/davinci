import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "../types/postTypes";
import { postService } from "../services/postServices/api";

// Query keys'leri merkezi olarak yönetmek için
export const postKeys = {
  all: ["posts"] as const,
  lists: () => [...postKeys.all, "list"] as const,
  list: (filters: string) => [...postKeys.lists(), { filters }] as const,
  details: () => [...postKeys.all, "detail"] as const,
  detail: (id: number) => [...postKeys.details(), id] as const,
  byUser: (userId: number) => [...postKeys.all, "byUser", userId] as const,
} as const;

// Tüm postları çekmek için hook
export const usePosts = () => {
  return useQuery<Post[], Error>({
    queryKey: postKeys.lists(),
    queryFn: postService.getAll,
    staleTime: 5 * 60 * 1000, // 5 dakika cache
    gcTime: 10 * 60 * 1000, // 10 dakika garbage collection (eskiden cacheTime)
  });
};

// Tek post çekmek için hook
export const usePost = (id: number) => {
  return useQuery<Post, Error>({
    queryKey: postKeys.detail(id),
    queryFn: () => postService.getById(id),
    enabled: !!id, // id yoksa çalışmasın
    staleTime: 5 * 60 * 1000,
  });
};

// Belirli bir kullanıcının postlarını çekmek için hook
export const usePostsByUser = (userId: number) => {
  return useQuery<Post[], Error>({
    queryKey: postKeys.byUser(userId),
    queryFn: () => postService.getByUserId(userId),
    enabled: !!userId, // userId yoksa çalışmasın
    staleTime: 5 * 60 * 1000,
  });
};

// Post oluşturmak için hook
export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (post: Omit<Post, "id">) => postService.create(post),
    onSuccess: (newPost) => {
      // Optimistic update için yeni postu cache'e ekle
      queryClient.setQueryData<Post[]>(postKeys.lists(), (oldPosts) => {
        return oldPosts ? [...oldPosts, newPost] : [newPost];
      });

      // Kullanıcının postları cache'ini de güncelle
      queryClient.setQueryData<Post[]>(
        postKeys.byUser(newPost.userId),
        (oldPosts) => {
          return oldPosts ? [...oldPosts, newPost] : [newPost];
        }
      );

      // Alternatif olarak sadece invalidate et
      // queryClient.invalidateQueries({ queryKey: postKeys.lists() });
      // queryClient.invalidateQueries({ queryKey: postKeys.byUser(newPost.userId) });
    },
    onError: (error) => {
      console.error("Post creation failed:", error);
    },
  });
};

// Post güncelleme hook'u
export const useUpdatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, post }: { id: number; post: Partial<Post> }) =>
      postService.update(id, post),
    onSuccess: (updatedPost, variables) => {
      // Tek post cache'ini güncelle
      queryClient.setQueryData(postKeys.detail(variables.id), updatedPost);

      // Postlar listesini güncelle
      queryClient.setQueryData<Post[]>(postKeys.lists(), (oldPosts) => {
        return oldPosts?.map((post) =>
          post.id === variables.id ? updatedPost : post
        );
      });

      // Kullanıcının postları cache'ini güncelle
      queryClient.setQueryData<Post[]>(
        postKeys.byUser(updatedPost.userId),
        (oldPosts) => {
          return oldPosts?.map((post) =>
            post.id === variables.id ? updatedPost : post
          );
        }
      );

      // Alternatif: invalidate
      // queryClient.invalidateQueries({ queryKey: postKeys.lists() });
      // queryClient.invalidateQueries({ queryKey: postKeys.detail(variables.id) });
      // queryClient.invalidateQueries({ queryKey: postKeys.byUser(updatedPost.userId) });
    },
    onError: (error) => {
      console.error("Post update failed:", error);
    },
  });
};

// Post silme hook'u
export const useDeletePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => postService.delete(id),
    onSuccess: (_, deletedId) => {
      // Önce silinecek postun bilgilerini al
      const deletedPost = queryClient.getQueryData<Post>(
        postKeys.detail(deletedId)
      );

      // Postu cache'den kaldır
      queryClient.removeQueries({ queryKey: postKeys.detail(deletedId) });

      // Ana listeden çıkar
      queryClient.setQueryData<Post[]>(postKeys.lists(), (oldPosts) => {
        return oldPosts?.filter((post) => post.id !== deletedId);
      });

      // Eğer post bilgisi varsa, kullanıcının post listesinden de çıkar
      if (deletedPost) {
        queryClient.setQueryData<Post[]>(
          postKeys.byUser(deletedPost.userId),
          (oldPosts) => {
            return oldPosts?.filter((post) => post.id !== deletedId);
          }
        );
      }

      // Alternatif: invalidate
      // queryClient.invalidateQueries({ queryKey: postKeys.lists() });
      // if (deletedPost) {
      //   queryClient.invalidateQueries({ queryKey: postKeys.byUser(deletedPost.userId) });
      // }
    },
    onError: (error) => {
      console.error("Post deletion failed:", error);
    },
  });
};
