import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { LOG_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import serverApi from "@/lib/apiInstances/serverApi";
import { getErrorMessage, getFromLocalStorage } from "@/utils";
import { getLogSyncType } from "@/utils/getlogSyncType";

import useToast from "./v2/useToast";

type LoadingType = {
  products: boolean;
  locations: boolean;
};
interface Intervals {
  [key: string]: NodeJS.Timeout;
}
type SyncHandlersArgs = {
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  setSyncLoading: React.Dispatch<React.SetStateAction<LoadingType>>;
  setSyncLoadingAll: React.Dispatch<React.SetStateAction<boolean>>;
  intervalRef: React.MutableRefObject<Intervals>;
};

export const useSyncHandlers = ({
  setSyncLoading,
  setSyncLoadingAll,
  intervalRef,
}: SyncHandlersArgs) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const syncAllType = "sync-all";
  const toast = useToast();
  const queryClient = useQueryClient();

  const invalidateProductsCategories = async () => {
    await queryClient.invalidateQueries({ queryKey: ["products"] });
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
    await queryClient.invalidateQueries({
      queryKey: ["sync_logs", "products"],
    });
  };

  const invalidateLocations = async () => {
    await queryClient.invalidateQueries({ queryKey: ["locations"] });
    await queryClient.invalidateQueries({
      queryKey: ["sync_logs", "locations"],
    });
  };

  const pollSyncStatus = async (type?: string) => {
    try {
      const params: { [key: string]: any } = {
        type,
      };
      const response = await serverApi.get(
        `/stores/${String(storeId)}/sync-status`,
        {
          params,
        },
      );
      if (response?.data?.sync) {
        if (type) {
          setSyncLoading((prevState) => ({ ...prevState, [type]: false }));
          clearInterval(intervalRef.current[type]);
          if (type === LOG_TYPES.PRODUCTS) {
            await invalidateProductsCategories();
          }
          if (type === LOG_TYPES.LOCATIONS) {
            await invalidateLocations();
          }
        } else {
          setSyncLoadingAll(false);
          setSyncLoading((prevState) => ({
            ...prevState,
            products: false,
            locations: false,
            subscription_plans: false,
          }));
          await invalidateProductsCategories();
          await invalidateLocations();

          clearInterval(intervalRef.current[syncAllType]);
        }
        toast.success("Sync completed.");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleSync = async (activeTab: string) => {
    toast.success("Syncing with your POS...");
    const type = getLogSyncType(activeTab);
    setSyncLoading((prevState) => ({ ...prevState, [type]: true }));
    try {
      await serverApi.get(`/stores/${String(storeId)}/${type}/sync`);
      intervalRef.current[type] = setInterval(() => pollSyncStatus(type), 5000);
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleSyncAll = async () => {
    toast.success("Syncing with your POS...");
    setSyncLoadingAll(true);
    setSyncLoading((prevState) => ({
      ...prevState,
      products: true,
      locations: true,
      subscription_plans: true,
    }));
    try {
      await Promise.all(
        Object.values(LOG_TYPES).map(async (type) => {
          await serverApi.get(`/stores/${String(storeId)}/${type}/sync`);
        }),
      );
      intervalRef.current[syncAllType] = setInterval(
        () => pollSyncStatus(),
        5000,
      );
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleSyncOnMount = async () => {
    try {
      const response = await serverApi.get(
        `/stores/${String(storeId)}/sync-status`,
      );
      for (const key in response.data?.types) {
        if (response.data?.types[key] === false) {
          setSyncLoading((prevState) => ({ ...prevState, [key]: true }));
          intervalRef.current[key] = setInterval(
            () => pollSyncStatus(key),
            5000,
          );
        }
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  useEffect(() => {
    void handleSyncOnMount();
    return () => {
      for (const key in intervalRef.current) {
        clearInterval(intervalRef.current[key]);
      }
    };
  }, []);

  return {
    pollSyncStatus,
    handleSync,
    handleSyncAll,
  };
};
