import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import { unsubscribeToTopics } from "@/firebase";

import Logo from "../../components/Logo";
import OnboardingWrapper from "../../components/OnboardingWrapper";
import Table from "../../components/Table";
import { LIMIT, USER_TYPES } from "../../config/constants";
import sessionConfig from "../../config/session";
import serverApi from "../../lib/apiInstances/serverApi";
import { Store, User } from "../../types";
import { getFromLocalStorage } from "../../utils";
import AdminSelectStores from "./AdminSelectStores";

interface DataType extends Store {
  locations_count: number;
  action: any;
}

const SelectStore: FC = () => {
  const router = useRouter();
  const tableHead: { name: keyof DataType; displayName: string }[] = [
    { name: "name", displayName: "Name" },
    { name: "locations_count", displayName: "Locations" },
    { name: "action", displayName: "" },
  ];
  const userObj = getFromLocalStorage<User>(sessionConfig.user);
  const storesCollection = getFromLocalStorage<Store[]>(sessionConfig.stores);

  const queryClient = useQueryClient();

  const [user, setUser] = useState<User>();
  const [stores, setStores] = useState<Store[]>([]);

  useEffect(() => {
    if (userObj) {
      setUser(userObj);
    }

    if (storesCollection) {
      setStores(storesCollection);
    }
  }, []);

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
    <OnboardingWrapper>
      {!router.pathname.includes("/dashboard") && (
        <div className="mb-16">
          <Logo blue className="h-16" />
        </div>
      )}

      {user?.first_name && (
        <h1 className="my-3 px-0 text-3xl font-semibold">
          Hi, {user?.first_name}
        </h1>
      )}

      <p className="mt-1 px-0">What store would you like to access</p>

      <div className="mt-4">
        {user?.type === USER_TYPES.ADMIN ? (
          <AdminSelectStores />
        ) : (
          <Table<DataType, Store>
            keyId="store_id"
            fields={tableHead}
            tableData={stores}
            customHeaderBg="bg-pd-gray-250"
            limit={LIMIT}
            paginationAction={() => () => null}
            builder={(field, data) => {
              switch (field.name) {
                case "name":
                  return data.name;
                case "locations_count":
                  return data.locations_count;
                case "action":
                  return (
                    <span
                      role="presentation"
                      className="font-semibold text-pd-blue-500 hover:cursor-pointer"
                      onClick={() => {
                        void selectStore(data);
                      }}
                    >
                      View dashboard
                    </span>
                  );
              }
            }}
          />
        )}
      </div>
    </OnboardingWrapper>
  );
};

export default SelectStore;
