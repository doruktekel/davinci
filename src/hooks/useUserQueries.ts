import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "../types/userTypes";
import { userService } from "../services/userServices/api";

// Query keys'leri merkezi olarak yönetmek için
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (filters: string) => [...userKeys.lists(), { filters }] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: number) => [...userKeys.details(), id] as const,
} as const;

// Tüm kullanıcıları çekmek için hook
export const useUsers = () => {
  return useQuery<User[], Error>({
    queryKey: userKeys.lists(),
    queryFn: userService.getAll,
    staleTime: 5 * 60 * 1000, // 5 dakika cache
    gcTime: 10 * 60 * 1000, // 10 dakika garbage collection (eskiden cacheTime)
  });
};

// Tek kullanıcıyı çekmek için hook
export const useUser = (id: number) => {
  return useQuery<User, Error>({
    queryKey: userKeys.detail(id),
    queryFn: () => userService.getById(id),
    enabled: !!id, // id yoksa çalışmasın
    staleTime: 5 * 60 * 1000,
  });
};

// Kullanıcı oluşturmak için hook
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (user: Omit<User, "id">) => userService.create(user),
    onSuccess: (newUser) => {
      // Optimistic update için yeni kullanıcıyı cache'e ekle
      queryClient.setQueryData<User[]>(userKeys.lists(), (oldUsers) => {
        return oldUsers ? [...oldUsers, newUser] : [newUser];
      });

      // Alternatif olarak sadece invalidate et
      // queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    onError: (error) => {
      console.error("User creation failed:", error);
    },
  });
};

// Kullanıcı güncelleme hook'u
export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, user }: { id: number; user: Partial<User> }) =>
      userService.update(id, user),
    onSuccess: (updatedUser, variables) => {
      // Tek kullanıcı cache'ini güncelle
      queryClient.setQueryData(userKeys.detail(variables.id), updatedUser);

      // Kullanıcılar listesini güncelle
      queryClient.setQueryData<User[]>(userKeys.lists(), (oldUsers) => {
        return oldUsers?.map((user) =>
          user.id === variables.id ? updatedUser : user
        );
      });

      // Alternatif: invalidate
      // queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      // queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) });
    },
    onError: (error) => {
      console.error("User update failed:", error);
    },
  });
};

// Kullanıcı silme hook'u
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => userService.delete(id),
    onSuccess: (_, deletedId) => {
      // Kullanıcıyı cache'den kaldır
      queryClient.removeQueries({ queryKey: userKeys.detail(deletedId) });

      // Listeden çıkar
      queryClient.setQueryData<User[]>(userKeys.lists(), (oldUsers) => {
        return oldUsers?.filter((user) => user.id !== deletedId);
      });

      // Alternatif: invalidate
      // queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    onError: (error) => {
      console.error("User deletion failed:", error);
    },
  });
};
