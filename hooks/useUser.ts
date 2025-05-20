'use client'
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getFollowersAction, getUserDetailsAction, toggleFollowAction } from "@/actions/user";

export const useUser = () => {
  const queryClient = useQueryClient();
  const getUserDetails = (userId: number) => {
    return useQuery({
      queryKey: ["user", userId],
      queryFn: () => getUserDetailsAction(userId),
      enabled: !!userId,
      retry: 2,
      refetchOnWindowFocus: false,
    });
  };

  const toggleFollow = useMutation({
    mutationFn: (userId: number) => toggleFollowAction(userId),
    onSuccess: (data, userId) => {
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
    },
  });
  const getFollowers = () => {
    return useQuery({
      queryKey: ["followers"],
      queryFn: async () => {
        const result = await getFollowersAction();
        if (!result.success) {
          throw new Error(result.error || "Failed to fetch followers");
        }
        return result.followers;
      },
      retry: 2,
      refetchOnWindowFocus: false,
    });
  };
  

  return {
    getFollowers,
    getUserDetails,
    toggleFollow,
  };
};
