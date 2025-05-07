import { useQuery } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getFromLocalStorage } from "@/utils";

const getCurrentUser = async () => {
  const { data }: { data: { user: User } } = await serverApi.get(
    "/users/current",
    {},
  );
  return data.user;
};

export const useGetCurrentUser = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);

  return useQuery({
    queryKey: ["user", user?.user_id],
    queryFn: () => {
      return getCurrentUser();
    },
    enabled: !!user,
    staleTime: 60 * 5000,
  });
};
