import { DropdownItem } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import getConfig from "next/config";
import { useRouter } from "next/router";
import { parseAsString, useQueryState } from "nuqs";
import React, { FC, useEffect, useState } from "react";

import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import { StoreVertical } from "@/types/Store";

import {
  DEBOUNCE_TIME,
  LIMIT,
  QUERY_PARAMS,
  VERTICAL_OPTIONS,
  VERTICALS,
} from "../../config/constants";
import sessionConfig from "../../config/session";
import useDebounce from "../../hooks/useDebounce";
import serverApi from "../../lib/apiInstances/serverApi";
import { Store } from "../../types";
import { getErrorMessage, getFromLocalStorage } from "../../utils";
import DeployStoreAppModal from "../modals/DeployStoreAppModal";
import Title from "../PageHeader";
import Table from "../Table";
import Button from "../v2/Button";
import Chip from "../v2/Chip";
import ConfirmationModal from "../v2/ConfirmationModal";
import Dropdown from "../v2/Dropdown";
import SearchBar from "../v2/SearchBar";
import Select from "../v2/Select";
import SendAdminNotification from "./SendAdminNotification";

const { SUBSCRIPTION_WAIVER_ID, DOMAIN, BOOKING_DOMAIN, JENKINS_URL } =
  getConfig().publicRuntimeConfig;

interface DataType {
  name: string;
  created_at: string;
  no_of_customers?: number;
  stripe_subscription_id?: string;
  locations_count?: string;
  subscription_amount?: string;
  vertical?: string;
  status?: string;
  action?: () => void;
}

type TableHeading = { name: keyof DataType; displayName: string };

const StoresData: FC = () => {
  const router = useRouter();
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const stores = getFromLocalStorage<Store[]>(sessionConfig.stores);
  const queryClient = useQueryClient();
  const toast = useToast();
  const disconnectStoreModalController = useModal<{
    store_id: string;
    name: string;
  }>();
  const [vertical, setVertical] = useQueryState(
    QUERY_PARAMS.vertical,
    parseAsString.withDefault(VERTICALS.ORDERING as StoreVertical),
  );
  const [status, setStatus] = useQueryState(
    QUERY_PARAMS.status,
    parseAsString.withDefault("active"),
  );
  const merchantNotificationController = useModal<{ store: Store }>();
  const deployAppController = useModal();

  const tableHead: TableHeading[] = [
    { name: "name", displayName: "Name" },
    { name: "no_of_customers", displayName: "No. of customers" },
    { name: "created_at", displayName: "Date of registration" },
    { name: "stripe_subscription_id", displayName: "Subscription status" },
    { name: "vertical", displayName: "Vertical" },
    { name: "status", displayName: "Status" },
    { name: "locations_count", displayName: "No. of locations" },
    { name: "subscription_amount", displayName: "Subscription price" },
    { name: "action", displayName: "" },
  ];

  const [selectedStores, setSelectedStores] = useState<Array<Store>>([]);
  const [deployAll, setDeployAll] = useState(false);
  const STATUS_OPTIONS = [
    {
      key: "all_status",
      value: "All Status",
      label: "All Status",
    },
    {
      key: "active",
      value: "Active",
      label: "Active",
    },
    {
      key: "deactivated",
      value: "Deactivated",
      label: "Deactivated",
    },
  ];

  const getStores = async (offset_value?: number) => {
    try {
      setLoading(true);
      const params: { [key: string]: any } = {
        limit: LIMIT,
        offset: offset_value ?? 0,
        vertical,
        minify: false,
        active: status === "all_status" ? undefined : status === "active",
      };

      if (storeNameFilter) {
        params.q = storeNameFilter;
      }

      const {
        data: { stores, total_stores },
      }: { data: { stores: Store[]; total_stores: number } } =
        await serverApi.get(`/admin/stores`, { params });

      if (stores) {
        setTotal(total_stores);
        localStorage.setItem(sessionConfig.stores, JSON.stringify(stores));
        queryClient.setQueryData(["admin_stores", {}], stores);
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const disconnectStore = async (store_id: string) => {
    setDisconnecting(true);
    try {
      const { data } = await serverApi.delete(
        `/stores/${store_id}/disconnect-pos`,
      );
      if (data?.store) {
        const idx = stores?.findIndex((s) => s.store_id === store_id);
        const temp = [...stores!];
        if (idx && idx > -1) {
          temp.splice(idx, 1, {
            ...stores?.find((s) => s.store_id === store_id),
            ...(data.store as Store),
          });
          localStorage.setItem(sessionConfig.stores, JSON.stringify(temp));
          queryClient.setQueryData(["admin_stores", {}], temp);
        }
      }
      disconnectStoreModalController.closeModal();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDisconnecting(false);
    }
  };

  const [storeNameFilter, setStoreNameFilter] = useQueryState(
    QUERY_PARAMS.name,
    parseAsString.withDefault(""),
  );
  const debouncedStoreSearch = useDebounce(storeNameFilter, DEBOUNCE_TIME);

  useEffect(() => {
    void getStores();
  }, [debouncedStoreSearch, vertical, status]);

  useEffect(() => {
    setDeployAll(stores?.length === selectedStores?.length);
  }, [stores, selectedStores]);

  function getDeployedStoresNames() {
    if (selectedStores.length > 3) {
      const displayedNames = selectedStores
        .filter((s, i) => i + 1 <= 3)
        .map((s) => s.name);
      return `${displayedNames.join(", ")} +${selectedStores.length - 3} more`;
    }

    return selectedStores.map((s) => s.name).join(", ");
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Title content="Stores" />
      </div>
      <div className="mb-4 flex gap-4">
        <div className="relative w-full">
          <SearchBar
            showSearchIcon
            value={storeNameFilter}
            handler={setStoreNameFilter}
            placeholder="Search stores by name"
          />
        </div>
        <Select
          aria-label="Select status"
          defaultSelectedKeys={[status]}
          data={STATUS_OPTIONS}
          onSelectionChange={(key) => {
            setStatus(key.currentKey as string);
          }}
          className="w-[200px]"
          triggerClass="shadow-none border border-pd-gray-300 data-[focus=true]:border-pd-gray-300 data-[hover=true]:border-foreground bg-transparent"
        />

        <Select
          aria-label="Select vertical"
          defaultSelectedKeys={[vertical]}
          data={VERTICAL_OPTIONS}
          onSelectionChange={(key) => {
            setVertical(key.currentKey as StoreVertical);
          }}
          className="w-[200px]"
          triggerClass="shadow-none border border-pd-gray-300 data-[focus=true]:border-pd-gray-300 data-[hover=true]:border-foreground bg-transparent"
        />
        <Button
          onClick={() => {
            if (!selectedStores.length) {
              return toast.error("Please select at least one store.");
            }
            deployAppController.openModal();
          }}
          className="w-[150px]"
        >
          Deploy apps
        </Button>
      </div>

      <Table<DataType, Store>
        fields={tableHead}
        tableData={stores ?? []}
        isLoading={loading}
        total={total}
        limit={LIMIT}
        keyId="store_id"
        paginationAction={getStores}
        showOrdering
        isDraggable
        enableSelections
        selectedFields={selectedStores?.map((store) => store?.store_id)}
        onSelectAll={() => {
          if (stores?.length === selectedStores?.length) {
            setSelectedStores([]);
          } else {
            setSelectedStores(stores || []);
          }
        }}
        onSelectField={(data) => {
          if (
            selectedStores?.find((store) => store.store_id === data?.store_id)
          ) {
            setSelectedStores(
              selectedStores?.filter(
                (store) => store?.store_id !== data?.store_id,
              ),
            );
          } else {
            setSelectedStores([...selectedStores, data]);
          }
        }}
        builder={(field, data) => {
          switch (field.name) {
            case "name":
              return <p className="pl-3 font-semibold">{data.name || ""}</p>;
            case "created_at":
              return (
                <p className="pl-3">
                  {new Date(data.created_at).toLocaleDateString() || ""}
                </p>
              );
            case "stripe_subscription_id":
              if (data.stripe_subscription_id === SUBSCRIPTION_WAIVER_ID) {
                return (
                  <span className="round whitespace-nowrap rounded-2xl bg-blue-200 px-4 py-2 font-normal">
                    Free account
                  </span>
                );
              }

              if (!data.stripe_subscription_id) {
                return (
                  <span className="round whitespace-nowrap rounded-2xl bg-gray-200 px-4 py-2 font-normal">
                    Unsubscribed account
                  </span>
                );
              }

              return (
                <span className="round whitespace-nowrap rounded-2xl bg-green-200 px-4 py-2 font-normal">
                  Subscribed account
                </span>
              );
            case "vertical":
              return (
                <Chip
                  color="default"
                  className="text-xs font-normal capitalize"
                >
                  {data?.vertical}
                </Chip>
              );
            case "status":
              return (
                <Chip
                  color="default"
                  className={`text-xs font-normal capitalize ${data.active ? "bg-[#AEE9D1]" : "bg-[#FED3D1]"}`}
                >
                  {data?.active ? "Active" : "Deactivated"}
                </Chip>
              );
            case "action":
              return (
                <>
                  <Dropdown>
                    <DropdownItem
                      key={"copy-id"}
                      onPress={() => {
                        void navigator.clipboard.writeText(data.store_id);
                        toast.success("Store ID copied");
                      }}
                    >
                      Copy store ID
                    </DropdownItem>
                    <DropdownItem
                      key={"customers"}
                      onPress={() => {
                        void router.push(
                          `/admin/stores/${data.store_id}/customers`,
                        );
                      }}
                    >
                      Customers
                    </DropdownItem>
                    <DropdownItem
                      key={"send-notification"}
                      onPress={() => {
                        merchantNotificationController.openModal({
                          store: data,
                        });
                      }}
                    >
                      Send notification
                    </DropdownItem>
                    <DropdownItem
                      key={"Settings"}
                      onPress={() => {
                        void router.push(
                          `/admin/stores/${data.store_id}/store-details`,
                        );
                      }}
                    >
                      Settings
                    </DropdownItem>
                    <DropdownItem
                      className={`${
                        data.active ? "" : "hidden"
                      } text-md text-pd-danger-500`}
                      key={"move"}
                      onPress={() => {
                        disconnectStoreModalController.openModal({
                          store_id: data.store_id,
                          name: data.name,
                        });
                      }}
                    >
                      Deactivate
                    </DropdownItem>
                    <DropdownItem
                      key={"link_dashboard"}
                      onPress={() => {
                        if (data?.vertical === VERTICALS.ORDERING) {
                          window.open(
                            `${DOMAIN}/dashboard?store_id=${data.store_id}`,
                            "_blank",
                          );
                        }
                        if (data?.vertical === VERTICALS.BOOKING) {
                          window.open(
                            `${BOOKING_DOMAIN}/dashboard?store_id=${data.store_id}`,
                            "_blank",
                          );
                        }
                      }}
                    >
                      Go to dashboard
                    </DropdownItem>
                  </Dropdown>
                </>
              );
            default:
              return data[field.name];
          }
        }}
      />

      {merchantNotificationController.isOpen && (
        <SendAdminNotification
          merchantNotificationController={merchantNotificationController}
        />
      )}

      {deployAppController.isOpen && (
        <DeployStoreAppModal
          controller={deployAppController}
          deploymentMode="multiple"
          storeIds={selectedStores.map((s) => s.store_id) || []}
          description={deployAll ? "All stores" : getDeployedStoresNames()}
          deployAll={deployAll}
          vertical={vertical}
        />
      )}

      <ConfirmationModal
        isOpen={disconnectStoreModalController.isOpen}
        onOpenChange={disconnectStoreModalController.onOpenChange}
        onClose={disconnectStoreModalController.closeModal}
        title="Deactivate store"
        successButtonLoader={disconnecting}
        handleSubmit={() =>
          disconnectStore(disconnectStoreModalController.modalData?.store_id)
        }
      >
        <div className="py-2">{`Are you sure you want to deactivate ${disconnectStoreModalController.modalData?.name}?`}</div>
      </ConfirmationModal>
      <style>
        {`
        .animate {
          transform: translateY(-50%);
        }
        `}
      </style>
    </div>
  );
};

export default StoresData;
