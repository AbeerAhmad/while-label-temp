import { Divider } from "@nextui-org/react";
import { formatDistanceToNow } from "date-fns";
import React, { FC, useEffect, useRef, useState } from "react";

import { LOG_TABS } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useGetSyncLogs } from "@/hooks/queries/syncPos/useSyncPosQuery";
import { useSyncHandlers } from "@/hooks/useSyncHandlers";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { Logs, LogsType, User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { getLogSyncType } from "@/utils/getlogSyncType";

import TabSwitch from "../../TabSwitch";
import Button from "../../v2/Button";

type LoadingType = {
  products: boolean;
  locations: boolean;
};
interface Intervals {
  [key: string]: NodeJS.Timeout;
}
const SyncPos: FC = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [activeTab, setActiveTab] = useState("Items & Categories");
  const [logs, setLogs] = useState<LogsType>();
  const [syncLoading, setSyncLoading] = useState<LoadingType>({
    products: false,
    locations: false,
  });
  const [syncLoadingAll, setSyncLoadingAll] = useState(false);

  const skeleton = useSkeleton();
  const { hasPermission } = usePermissions(user);

  const { data: syncLogs, isLoading } = useGetSyncLogs(
    getLogSyncType(activeTab),
  );

  const updateSyncPosPermissions = hasPermission("syncPos:update");

  const intervalRef = useRef<Intervals>({});
  const { handleSync, handleSyncAll } = useSyncHandlers({
    setActiveTab,
    setSyncLoading,
    setSyncLoadingAll,
    intervalRef,
  });

  useEffect(() => {
    setLogs(syncLogs);
  }, [activeTab, syncLogs]);

  return (
    <div className="w-full bg-white">
      <div className="w-full pb-4 md:p-4">
        <div className="flex flex-row justify-between px-2 py-4 pl-13 shadow-sm md:items-center md:pl-0 md:pt-0 md:shadow-none">
          <h3 className="text-lg font-medium ">Sync POS</h3>
          <Button
            onClick={handleSyncAll}
            isLoading={syncLoadingAll}
            isDisabled={
              syncLoadingAll ||
              Object.values(syncLoading).includes(true) ||
              !updateSyncPosPermissions
            }
          >
            Sync all
          </Button>
        </div>

        <div className="border-1 border-pd-gray-300 bg-white pb-2 md:rounded-lg">
          <div className="px-5 py-4 md:hidden">
            <h2 className="text-xl font-semibold ">Log</h2>
          </div>
          <Divider className="md:hidden" />

          <div className="px-5 py-4">
            <TabSwitch
              tabs={[
                { tabName: LOG_TABS.ITEMCATEGORIES },
                { tabName: LOG_TABS.LOCATIONS },
              ]}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
            <Divider />
          </div>

          <div className="px-5">
            <div className="w-full">
              <div className="pb-3">
                <p className="pb-2">
                  Synchronize your app with your point of sale system
                  exclusively for {activeTab}.
                </p>
                <Button
                  onClick={() => handleSync(activeTab)}
                  isLoading={
                    syncLoading[getLogSyncType(activeTab) as keyof LoadingType]
                  }
                  isDisabled={
                    syncLoading[
                      getLogSyncType(activeTab) as keyof LoadingType
                    ] || !updateSyncPosPermissions
                  }
                >
                  Run sync
                </Button>
              </div>
              <Divider />
              <div className="w-full">
                <div className="hidden py-4 md:block">
                  <h2 className="text-xl font-semibold ">Log</h2>
                </div>
                <Divider className="hidden md:block" />
                <div className={`pt-2 md:pt-0 ${isLoading ? "mt-2 py-4" : ""}`}>
                  {isLoading ? (
                    skeleton.list()
                  ) : (
                    <ul>
                      {logs?.logs?.map((log: Logs, index) => {
                        return (
                          <li
                            key={index}
                            className="space-y-0.5 py-2 md:space-y-2"
                          >
                            <h2 className="text-[0.875rem] font-semibold">
                              {formatDistanceToNow(new Date(log.created_at), {
                                includeSeconds: true,
                              })}{" "}
                              ago
                            </h2>
                            <div className="flex flex-wrap gap-3 md:gap-6">
                              <p className="text-[#D72C0D]">
                                Deleted: {log.data.deleted}
                              </p>
                              {log.type === "products" && (
                                <p>Images: {log.data.imagesToBeTransformed}</p>
                              )}
                              <p>Total synced: {log.data.read}</p>
                            </div>
                            <Divider />
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SyncPos;
