import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type merchantType = {
  first_name: string;
  last_name: string;
  access_level: string;
  email: string;
  phone: string | undefined;
};

const createMerchant = async (payload: merchantType) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  const {
    data,
  }: {
    data: {
      user: User;
    };
  } = await serverApi.post(`/stores/${String(storeId)}/merchants`, {
    ...payload,
  });
  return data.user;
};

const updateMerchant = async (payload: merchantType, merchant_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: {
      user: User;
    };
  } = await serverApi.put(
    `/stores/${String(storeId)}/merchants/${merchant_id}`,
    {
      ...payload,
    },
  );
  return data.user;
};

const deleteMerchant = async (merchant_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  await serverApi.delete(`/stores/${String(storeId)}/merchants/${merchant_id}`);
  return merchant_id;
};

const resendInvite = async (merchant_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);

  await serverApi.put(
    `/stores/${String(storeId)}/merchants/${merchant_id}/resend-invite`,
    {},
  );
};

export const useCreateMerchant = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: merchantType) => {
      return createMerchant(payload);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["user_management"], (oldUsers: User[]) => {
        return [...oldUsers, data];
      });
      toast.success("New user added successfully");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useUpdateMerchant = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: merchantType & { merchant_id: string }) => {
      const { merchant_id, ...data } = payload;
      return updateMerchant(data, merchant_id);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["user_management"], (oldUsers: User[]) => {
        const updatedMerchants = oldUsers?.map((merchant) => {
          if (merchant.user_id === data.user_id) {
            return data;
          }
          return merchant;
        });
        return updatedMerchants;
      });
      toast.success("User details successfully updated");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useDeleteMerchant = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (merchant_id: string) => {
      return deleteMerchant(merchant_id);
    },
    onSuccess: (merchant_id) => {
      queryClient.setQueryData(["user_management"], (oldUsers: User[]) => {
        return oldUsers?.filter((merchant) => merchant.user_id !== merchant_id);
      });
      toast.success("User successfully removed");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

export const useResendInviteToMerchant = () => {
  const toast = useToast();

  return useMutation({
    mutationFn: (merchant_id: string) => {
      return resendInvite(merchant_id);
    },
    onSuccess: () => {
      toast.success("Invite sent successfully");
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
