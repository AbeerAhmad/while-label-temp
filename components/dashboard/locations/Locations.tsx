import { Chip, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { addHours, getDay, isWithinInterval, set } from "date-fns";
import Link from "next/link";
import type { FC, ReactNode } from "react";
import React, { useEffect, useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { IoIosArrowForward } from "react-icons/io";

import { RefreshIcon } from "@/components/svg/RefreshIcon";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import { DEBOUNCE_TIME } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useUpdateLocation } from "@/hooks/mutations/locations/useLocationMutation";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useDebounce from "@/hooks/useDebounce";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { Location, PageLayout, Store, User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import PageHeader from "../../PageHeader";
import Button from "../../v2/Button";
import SearchBar from "../../v2/SearchBar";
import Switch from "../../v2/Switch";
import Table from "../../v2/Table";

const LIMIT = 25;

type LocationTableType = {
  key: string;
  name: string;
  phone: string;
  address: string;
  pickup: ReactNode;
  delivery: ReactNode;
  active: ReactNode;
  menu: ReactNode;
};

const LocationTableColumns = [
  {
    key: "name",
    label: "Location name",
  },
  {
    key: "address",
    label: "Address",
  },
  {
    key: "phone",
    label: "Phone",
  },
  {
    key: "pickup",
    label: "Pickup",
  },
  {
    key: "delivery",
    label: "Delivery",
  },
  {
    key: "active",
    label: "Active",
  },
  {
    key: "menu",
    label: "",
  },
];

const Locations: FC<{ store: Store | null | undefined }> & PageLayout = ({
  store,
}) => {
  const queryClient = useQueryClient();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [locationsTableData, setLocationsTableData] = useState<
    LocationTableType[]
  >([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [sortOrder, setSortOrder] = useState({
    orderBy: "desc",
    sortBy: "active",
  });
  const [page, setPage] = useState(0);
  const skeleton = useSkeleton();
  const updateLocation = useUpdateLocation();

  const debouncedLocationSearch = useDebounce(searchQuery, DEBOUNCE_TIME);
  const toast = useToast();
  const visibilityController = useModal<{
    name: string;
    id: string;
    value: boolean;
  }>();

  const {
    data,
    isLoading,
    isPlaceholderData,
    isError,
    error,
    refetch,
    isFetching,
  } = useGetLocations(
    debouncedLocationSearch,
    [],
    sortOrder.orderBy,
    sortOrder.sortBy,
    page,
  );

  const { hasPermission, canUserMutate } = usePermissions(user);

  const updateLocationsPermissions = hasPermission("locations:update");

  const locations = useFilteredLocations(data?.locations);

  const sync = async () => {
    setSyncLoading(true);
    try {
      await serverApi.get(
        `/stores/${store?.store_id as string}/locations/sync`,
      );
      await refetch();
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      setSyncLoading(false);
    }
  };

  const getLocationDetailsRoute = (locationId: string) =>
    `locations/${locationId}`;

  const toggleLocationVisibility = (locationId: string, active: boolean) => {
    if (!canUserMutate([locationId], false)) {
      return toast.error("Insufficient location permission scope ");
    }

    updateLocation.mutate(
      { active, locationId },
      {
        onSuccess: () => {
          toast.success(`Location visibility ${active ? "on" : "off"}`);
        },
        onSettled: () => {
          visibilityController.closeModal();
        },
      },
    );
  };

  const getFulfillmentStatusChip = (
    status: "Open" | "Closed" | "Disabled",
  ): JSX.Element => {
    const statusStyles = {
      Open: { bg: "bg-[#AEE9D1]", color: "bg-[#007F5F]" },
      Closed: { bg: "bg-[#FFD79D]", color: "bg-[#B98900]" },
      Disabled: { bg: "bg-[#E4E5E7]", color: "bg-[#6D7175]" },
    };

    return (
      <Chip
        size="sm"
        startContent={
          <span
            className={`ml-1 size-2 rounded-full ${statusStyles[status].color}`}
          />
        }
        className={`border-none ${statusStyles[status].bg} text-sm capitalize`}
      >
        {status}
      </Chip>
    );
  };

  const getFulfillmentStatus = (location: Location, isPickup: boolean) => {
    const operationHours = isPickup
      ? location.pickup_hours
      : location.delivery_hours;
    const isEnabled = isPickup ? location.pickup : location.delivery;

    if (isEnabled) {
      const today = new Date();
      const dayOfWeek = getDay(today);

      // Filter all today's pickup hours from the array
      const todayOperationHours = operationHours.filter(
        (hours) => hours.day === dayOfWeek,
      );

      // Check if there are any time slots for today
      if (todayOperationHours?.length > 0) {
        // Check each time slot to see if the current time is within the start and end times
        const isOpen = todayOperationHours.some((todayHours) => {
          const startTime = set(today, {
            hours: parseInt(todayHours.start_time.split(":")[0], 10),
            minutes: parseInt(todayHours.start_time.split(":")[1], 10),
            seconds: 0,
          });
          let endTime = set(today, {
            hours: parseInt(todayHours.end_time.split(":")[0], 10),
            minutes: parseInt(todayHours.end_time.split(":")[1], 10),
            seconds: 0,
          });

          //TODO: Check for legacy data where end time is in 12 hours format
          if (startTime > endTime) {
            endTime = addHours(endTime, 12);
          }

          return isWithinInterval(today, { start: startTime, end: endTime });
        });

        if (isOpen) {
          return getFulfillmentStatusChip("Open");
        }

        return getFulfillmentStatusChip("Closed");
      }
    }
    // If there are no hours for today or the service is disabled, return Disabled
    return getFulfillmentStatusChip("Disabled");
  };

  useEffect(() => {
    if (locations) {
      const tableData: LocationTableType[] = locations.map((location) => {
        return {
          key: location.location_id,
          name: location.business_name,
          phone: location.phone,
          address: location.address?.addressLine1,
          pickup: getFulfillmentStatus(location, true),
          delivery: getFulfillmentStatus(location, false),
          active: (
            <Switch
              isDisabled={!updateLocationsPermissions}
              isSelected={location.active}
              onValueChange={(value) => {
                visibilityController.openModal({
                  name: location.business_name,
                  id: location.location_id,
                  value,
                });
              }}
            />
          ),
          menu: (
            <Link
              href={{
                pathname: getLocationDetailsRoute(location.location_id),
              }}
            >
              <button
                disabled={!updateLocationsPermissions}
                className="align-right flex w-full justify-end px-5"
              >
                <IoIosArrowForward size={22} color="#A098AE" />
              </button>
            </Link>
          ),
        };
      });
      setLocationsTableData(tableData);
    }
  }, [data]);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="w-full p-4">
      <div className="flex flex-wrap items-center justify-between pb-2">
        <PageHeader content="Locations" />
        <Button
          onClick={sync}
          isDisabled={
            syncLoading || !store?.active || !updateLocationsPermissions
          }
          isLoading={syncLoading}
        >
          <span>Sync with POS</span>
        </Button>
      </div>
      <div className="rounded-md bg-white pt-2">
        <div className="flex w-full  items-center gap-3 rounded-t-md border-x border-t border-pd-gray-200 p-2 shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className={"flex w-full flex-wrap justify-end gap-2"}>
            <div className={`${showSearchBar ? "flex-1" : ""}`}>
              <SearchBar
                placeholder="Search locations"
                setActionButton={setShowSearchBar}
                actionButton={showSearchBar}
                showActionButton={true}
                handler={setSearchQuery}
              />
            </div>

            <Tooltip color="foreground" showArrow content="Refresh">
              <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
                <Button
                  size="md"
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["locations"],
                    });
                  }}
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  variant="bordered"
                  color="default"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
            </Tooltip>
            <div className={`${showSearchBar ? "hidden sm:flex" : ""}`}>
              <Button
                variant="bordered"
                color="default"
                size="md"
                className="min-w-12 gap-0 rounded-md px-1 text-black"
                onClick={() => {
                  setSortOrder({
                    sortBy: "name",
                    orderBy: sortOrder.orderBy === "desc" ? "asc" : "desc",
                  });
                }}
              >
                <BiSortAlt2 color="#5C5F62" size={22} />
              </Button>
            </div>
          </div>
        </div>
        {isLoading ? (
          skeleton.list()
        ) : (
          <Table
            className="overflow-x-auto"
            removeWrapper
            baseClass="rounded-none border-x border-pd-gray-200 shadow-[0_1px_4px_rgb(0,0,0,0.2)]"
            thClass="!rounded-none bg-[#FAFBFB] border-b border-gray-200 text-black font-medium text-sm sm:py-4 py-6 "
            columns={LocationTableColumns}
            rows={locationsTableData}
            showPagination={true}
            isLoading={isPlaceholderData}
            paginationAction={setPage}
            limit={LIMIT}
            total={data?.total}
          />
        )}
      </div>

      <ConfirmationModal
        isDisabled={!updateLocationsPermissions}
        isOpen={visibilityController.isOpen}
        onOpenChange={visibilityController.onOpenChange}
        onClose={visibilityController.closeModal}
        successButtonLoader={updateLocation.isPending}
        title={`Turn ${
          visibilityController?.modalData?.value ? "on" : "off"
        } location`}
        handleSubmit={() => {
          toggleLocationVisibility(
            String(visibilityController?.modalData?.id),
            Boolean(visibilityController?.modalData?.value),
          );
        }}
      >
        <h3>
          {`Are you sure you want to turn ${
            visibilityController?.modalData?.value ? "on" : "off"
          }  ${visibilityController?.modalData?.name ?? ""} location?`}
        </h3>
      </ConfirmationModal>
    </div>
  );
};

export default Locations;
