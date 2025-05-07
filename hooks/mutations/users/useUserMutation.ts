import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getErrorMessage } from "@/utils";

type UserMutationType = {
  first_name?: string;
  last_name?: string;
  notifications_preference?: {
    alert_for_new_order: boolean;
    use_sound: boolean;
    notify_all_locations: boolean;
    sound_preference: string | null | undefined;
    notify_location_ids?: string[];
  };
};

const updateUser = async (payload: UserMutationType, user_id: string) => {
  const {
    data,
  }: {
    data: {
      user: User;
    };
  } = await serverApi.put(`/users/${user_id}`, {
    ...payload,
  });
  return data.user;
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: UserMutationType & { user_id: string }) => {
      const { user_id, ...data } = payload;
      return updateUser(data, user_id);
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ["user", data.user_id],
      });
      localStorage.setItem(sessionConfig?.user, JSON.stringify(data));
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
