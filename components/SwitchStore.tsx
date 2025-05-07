import { Divider, Image, Link } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import getConfig from "next/config";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";

import { DEBOUNCE_TIME } from "@/config/constants";
import sessionConfig from "@/config/session";
import { unsubscribeToTopics } from "@/firebase";
import { useGetAllStores } from "@/hooks/queries/admin/store/useAdminGetAllStores";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useDebounce from "@/hooks/useDebounce";
import serverApi from "@/lib/apiInstances/serverApi";
import { ModalHook } from "@/types/UseModal";
import { isNullOrEmpty } from "@/utils";

import Modal from "./v2/Modal";
import SearchBar from "./v2/SearchBar";
import Spinner from "./v2/Spinner";
import Switch from "./v2/Switch";

const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

type Props = {
  storeSelectorController: ModalHook;
};
const SwitchStore: FC<Props> = ({ storeSelectorController }) => {
  const router = useRouter();
  const [storeNameFilter, setStoreNameFilter] = useState("");
  const debouncedStoreSearch = useDebounce(storeNameFilter, DEBOUNCE_TIME);
  const [activeStoresOnly, setActiveStoresOnly] = useState(true);
  const [selectedStoreId, setSelectedStoreId] = useState<string>();

  const {
    data: storesData,
    isLoading,
    isPlaceholderData,
  } = useGetAllStores({
    nameFilter: debouncedStoreSearch,
    isActiveOnly: activeStoresOnly,
    minify: false,
  });

  const queryClient = useQueryClient();
  const { data: store, isFetching } = useGetActiveStore(selectedStoreId);

  useEffect(() => {
    if (selectedStoreId && !isFetching)
      void (async () => {
        await unsubscribeToTopics();
        localStorage.setItem(sessionConfig.store, JSON.stringify(store));
        localStorage.setItem(
          sessionConfig.activeStore,
          String(store?.store_id),
        );
        queryClient.clear();
        await serverApi.post("/auth/set-access", {
          active: !!store?.active,
          trial_expired: false,
        });
        await router.replace("/dashboard");
      })();
  }, [selectedStoreId, isFetching]);

  return (
    <Modal
      isOpen={storeSelectorController.isOpen}
      onClose={storeSelectorController.closeModal}
      onOpenChange={storeSelectorController.onOpenChange}
      onOpen={storeSelectorController.openModal}
      title={
        <div className="flex flex-col gap-2">
          <h1>Switch store</h1>
          <Switch
            isSelected={activeStoresOnly}
            onValueChange={(value) => setActiveStoresOnly(value)}
          >
            Active stores only
          </Switch>
        </div>
      }
      placement="top"
      size="2xl"
      scrollBehavior="inside"
      showModalFooter={false}
      showOpenButton={false}
    >
      <div className="relative">
        <Spinner
          className="absolute left-0 top-0 z-50 flex size-full flex-col items-center justify-center"
          loading={isLoading || isPlaceholderData || isFetching}
          overlayEffect={isFetching}
        />

        <SearchBar
          showSearchIcon
          placeholder="Search store name"
          handler={setStoreNameFilter}
        />
        <div className="flex flex-col gap-6 py-4">
          {storesData?.stores?.map((store, index) => {
            return (
              <div key={store.store_id} className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-start gap-2">
                    <Image
                      src={
                        !isNullOrEmpty(store?.logo_url)
                          ? store.logo_url
                          : PLACEHOLDER_IMG
                      }
                      alt="store logo"
                      width={50}
                      height={50}
                      className="object-contain"
                      isZoomed
                    />
                    <div className="flex flex-col gap-1">
                      <h1 className="text-sm font-medium">{store.name}</h1>
                      <p className="text-sm">
                        {store.locations_count} locations
                      </p>
                    </div>
                  </div>
                  <Link
                    className="cursor-pointer text-sm text-[#2C6ECB]"
                    onClick={() => setSelectedStoreId(store.store_id)}
                  >
                    View dashboard
                  </Link>
                </div>
                {index + 1 !== storesData?.stores.length && <Divider />}
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

export default SwitchStore;
