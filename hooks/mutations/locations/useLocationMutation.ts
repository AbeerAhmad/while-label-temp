import { useMutation, useQueryClient } from "@tanstack/react-query";

import sessionConfig from "@/config/session";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location } from "@/types";
import {
  FulfillmentInstructions,
  LocationGoogleReviewPayload,
} from "@/types/Location";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

type LocationHours = {
  day: number;
  start_time: string | null;
  end_time: string | null;
};
type LocationMutationType =
  | {
      pickup: boolean;
      delivery: boolean;
      pickup_hours: LocationHours[];
      delivery_hours: LocationHours[];
      business_name: string;
      phone: string;
      active: boolean | undefined;
      use_same_pickup_hours: boolean;
      use_same_delivery_hours: boolean;
      fulfillment_instructions?: FulfillmentInstructions;
    }
  | { active: boolean }
  | { locations: LocationGoogleReviewPayload[] };

const updateLocation = async (
  payload: LocationMutationType,
  locationId: string,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: Location;
  } = await serverApi.put(
    `/stores/${storeId as string}/locations/${String(locationId)}`,
    {
      ...payload,
    },
  );
  return data;
};

export const useUpdateLocation = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: LocationMutationType & { locationId: string }) => {
      const { locationId, ...data } = payload;
      return updateLocation(data, locationId);
    },
    onSuccess: async (data: Location) => {
      await queryClient.invalidateQueries({
        queryKey: ["locations"],
      });
      if (queryClient.getQueryData(["locations_by_id", data.location_id])) {
        queryClient.setQueryData(["locations_by_id", data.location_id], data);
      }
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};

const updateLocationGoogleReviewLinks = async (
  payload: LocationMutationType,
) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const {
    data,
  }: {
    data: Location;
  } = await serverApi.put(
    `/stores/${storeId as string}/locations/google-review`,
    payload,
  );
  return data;
};

export const useUpdateLocationGoogleReviewLinks = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: LocationMutationType) => {
      return updateLocationGoogleReviewLinks(payload);
    },
    onSuccess: async (data: Location) => {
      await queryClient.invalidateQueries({
        queryKey: ["locations"],
      });
      if (queryClient.getQueryData(["locations_by_id", data.location_id])) {
        queryClient.setQueryData(["locations_by_id", data.location_id], data);
      }
    },
    onError(error) {
      toast.error(getErrorMessage(error));
    },
  });
};
