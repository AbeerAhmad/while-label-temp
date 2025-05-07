import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Coupon } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type UpdatePayload = {
  coupon_id: string;
};
type PartialCouponUpdate = UpdatePayload & Partial<Coupon>;
const updateCoupon = async (payload: PartialCouponUpdate) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { coupon_id, ...payloadData } = payload;
  const { data }: { data: { coupons: Coupon } } = await serverApi.put(
    `/stores/${String(storeId)}/coupons/${String(coupon_id)}`,
    {
      ...payloadData,
    },
  );
  return data;
};

const deleteCoupon = async (coupon_id: string) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { coupons: Coupon } } = await serverApi.delete(
    `/stores/${String(storeId)}/coupons/${String(coupon_id)}`,
  );
  return data;
};

const createCoupon = async (payload: Coupon) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const { data }: { data: { coupon: Coupon[] } } = await serverApi.post(
    `/stores/${String(storeId)}/coupons`,
    payload,
  );
  return data?.coupon[0];
};

const useCreateCoupon = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: Coupon) => {
      return createCoupon(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["coupons"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
const useUpdateCoupon = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (payload: PartialCouponUpdate) => {
      return updateCoupon(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["coupons"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
const useDeleteCoupon = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (coupon_id: string) => {
      return deleteCoupon(coupon_id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["coupons"],
      });
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
export { useCreateCoupon, useDeleteCoupon, useUpdateCoupon };
