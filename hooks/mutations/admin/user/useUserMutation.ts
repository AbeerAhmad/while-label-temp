import { useMutation } from "@tanstack/react-query";

import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getErrorMessage } from "@/utils";

type UserPlanMutationType = { [key: string]: any };

const updateUser = async (payload: UserPlanMutationType, userId: string) => {
  const { data }: { data: { user: User } } = await serverApi.put(
    `/admin/users/${userId}`,
    payload,
  );
  return data;
};

const deleteUser = async (userId: string) => {
  const { data }: { data: { user: User } } = await serverApi.delete(
    `/admin/users/${userId}`,
  );
  return data;
};

export const useUpdateUser = () => {
  const toast = useToast();

  return useMutation({
    mutationFn: ({
      payload,
      userId,
    }: {
      payload: UserPlanMutationType;
      userId: string;
    }) => updateUser(payload, userId),
    onSuccess: () => {
      toast.success("User updated successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeleteUser = () => {
  const toast = useToast();

  return useMutation({
    mutationFn: (userId: string) => deleteUser(userId),
    onSuccess: () => {
      toast.success("User deleted successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error));
    },
  });
};
