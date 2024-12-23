import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUserDetailsAction, toggleFollowAction } from "@/actions/user";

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

  return {
    getUserDetails,
    toggleFollow,
  };
};
