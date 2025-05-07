import { keepPreviousData, useQuery } from "@tanstack/react-query";

import serverApi from "@/lib/apiInstances/serverApi";
type Props = {
  iosBundleId: string;
  androidBundleId: string;
  storeId: string;
  enabled: boolean;
};
type AppVersionType = {
  ios_app_version: string;
  android_app_version: string;
};
const getAppsVersion = async ({
  storeId,
  iosBundleId,
  androidBundleId,
}: Props) => {
  const { data }: { data: AppVersionType } = await serverApi.get(
    `/stores/${String(storeId)}/app-version`,
    {
      params: { iosBundleId, androidBundleId },
    },
  );
  return data;
};

export const useGetAppVersion = (options: Props) => {
  const { storeId, enabled } = options;
  return useQuery({
    queryKey: ["app_versions", storeId],
    enabled,
    queryFn: () => getAppsVersion(options),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000, // 5 minutes in milliseconds
  });
};
