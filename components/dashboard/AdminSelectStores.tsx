import { useQueryClient } from "@tanstack/react-query";
import getConfig from "next/config";
import { useRouter } from "next/router";
import React, { FC, useState } from "react";

import { unsubscribeToTopics } from "@/firebase";
import { useGetAllStores } from "@/hooks/queries/admin/store/useAdminGetAllStores";

import { DEBOUNCE_TIME, LIMIT } from "../../config/constants";
import sessionConfig from "../../config/session";
import useDebounce from "../../hooks/useDebounce";
import serverApi from "../../lib/apiInstances/serverApi";
import { Store } from "../../types";
import { isNullOrEmpty } from "../../utils";
import Table from "../Table";
import SearchBar from "../v2/SearchBar";

const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

interface DataType {
  name: string;
  locations_count: number;
  action: any;
}

const AdminSelectStores: FC = () => {
  const router = useRouter();
  const [storeNameFilter, setStoreNameFilter] = useState("");
  const debouncedStoreSearch = useDebounce(storeNameFilter, DEBOUNCE_TIME);
  const queryClient = useQueryClient();
  const {
    data: storesData,
    isFetching,
    refetch,
  } = useGetAllStores({ nameFilter: debouncedStoreSearch, isActiveOnly: true });
  const tableHead: { name: keyof DataType; displayName: string }[] = [
    { name: "name", displayName: "Name" },
    { name: "locations_count", displayName: "Locations" },
    { name: "action", displayName: "" },
  ];

  const selectStore = async (store: Store) => {
    await unsubscribeToTopics();
    localStorage.setItem(sessionConfig.store, JSON.stringify(store));
    localStorage.setItem(sessionConfig.activeStore, store.store_id);
    queryClient.clear(); // Reset any previously stored cache queries
    await serverApi.post("/auth/set-access", {
      active: store.active,
      trial_expired: false,
    });

    const { redirect_to } = router.query;

    if (redirect_to && typeof redirect_to === "string") {
      await router.replace(redirect_to);
      return;
    }
    await router.replace("/dashboard");
  };

  return (
    <div>
      <div className="mb-4">
        <SearchBar
          showSearchIcon
          handler={setStoreNameFilter}
          value={storeNameFilter}
        />
      </div>
      <Table<DataType, Store>
        fields={tableHead}
        tableData={storesData?.stores ?? []}
        isLoading={isFetching}
        total={storesData?.total_stores}
        limit={LIMIT}
        keyId="store_id"
        paginationAction={() => {
          void refetch();
        }}
        showOrdering
        builder={(field, data) => {
          switch (field.name) {
            case "name":
              return (
                <div className="flex items-center gap-3">
                  <img
                    src={
                      !isNullOrEmpty(data?.logo_url)
                        ? data.logo_url
                        : PLACEHOLDER_IMG
                    }
                    alt={data?.name || ""}
                    className="size-[50px] rounded-full object-cover"
                  />
                  <span>{data?.name || ""}</span>
                </div>
              );
            case "locations_count":
              return data.locations_count;
            case "action":
              return (
                <span
                  data-cy={`${data?.name?.replaceAll(" ", "_")}_store`}
                  role="presentation"
                  className="font-semibold text-pd-blue-500 hover:cursor-pointer"
                  onClick={() => {
                    void selectStore(data);
                  }}
                >
                  View dashboard
                </span>
              );
            default:
              return data[field.name];
          }
        }}
      />
    </div>
  );
};

export default AdminSelectStores;
