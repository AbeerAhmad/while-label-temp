import { DropdownItem, Tooltip } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { format, parse } from "date-fns";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect, useState } from "react";

import LocationListModal from "@/components/modals/LocationListModal";
import { RefreshIcon } from "@/components/svg/RefreshIcon";
import Table from "@/components/Table";
import Button from "@/components/v2/Button";
import Card from "@/components/v2/Card";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Dropdown from "@/components/v2/Dropdown";
import { DAYS_OF_THE_WEEK, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import { useDeleteCategorySchedule } from "@/hooks/mutations/categorySchedules/useCategorySchedules";
import { useGetAllCategorySchedules } from "@/hooks/queries/categorySchedules/useCategorySchedulesQuery";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import {
  CategoryScheduleType,
  CreateCategoryScheduleType,
} from "@/types/CategorySchedule";
import { getErrorMessage, getFromLocalStorage, truncateText } from "@/utils";
import { groupCategoryScheduleByCategory } from "@/utils/categorySchedule";

import CreateEditSchedule from "./CreateEditSchedule";

interface DataType extends CategoryScheduleType {
  action?: () => void;
}

const CategorySchedules: FC = () => {
  const queryClient = useQueryClient();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const toast = useToast();
  const locationsInfoController = useModal<{
    name: string;
    image: string;
    locationNames: ({ name: string; address: string } | undefined)[];
  }>();
  const {
    data: categoryScheduleList,
    isLoading: initialLoading,
    isError,
    error,
    isPlaceholderData,
    isFetching,
  } = useGetAllCategorySchedules();
  const deleteSchedule = useDeleteCategorySchedule();
  const skeleton = useSkeleton();
  const deleteScheduleModalController = useModal<{
    scheduleIds: string[];
  }>();
  const { data: { locations } = { locations: [] } } = useGetLocations("");
  const createScheduleController = useModal<{
    schedule?: CreateCategoryScheduleType;
  }>();
  const router = useRouter();
  const categoryId = router.query?.categoryId || "";
  const categoryName =
    categoryScheduleList?.find(
      (schedule) => schedule.category_id === categoryId,
    )?.category_name || "";
  const [groupedSchedule, setGroupedSchedule] = useState<
    [string, CreateCategoryScheduleType[]][]
  >([]);
  const { hasPermission, canUserMutate } = usePermissions(user);
  const updateCategorySchedulesPermissions = hasPermission(
    "categorySchedules:update",
  );
  const createCategorySchedulesPermissions = hasPermission(
    "categorySchedules:create",
  );

  const deleteScheduleHandler = () => {
    if (!updateCategorySchedulesPermissions) {
      toast.error("Insufficient permission to delete a category schedule");
      return;
    }

    const schedule = categoryScheduleList?.find(
      (schedule) =>
        schedule?.category_schedule_id ===
        deleteScheduleModalController.modalData?.scheduleIds?.[0],
    );
    if (!canUserMutate(schedule?.location_ids ?? [], schedule?.all_locations)) {
      return toast.error("Insufficient location permission scope ");
    }

    deleteSchedule.mutate(
      deleteScheduleModalController.modalData?.scheduleIds,
      {
        onSuccess: () => {
          deleteScheduleModalController.closeModal();
        },
      },
    );
  };

  useEffect(() => {
    if (categoryScheduleList) {
      setGroupedSchedule(
        groupCategoryScheduleByCategory(
          categoryId
            ? categoryScheduleList?.filter(
                (item) => item.category_id === categoryId,
              )
            : categoryScheduleList,
        ),
      );
    }
  }, [categoryScheduleList, categoryId]);

  if (initialLoading) {
    return <div className="p-4">{skeleton.list()}</div>;
  }

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  const tableHead: {
    name: keyof DataType;
    displayName: string;
    className?: string;
  }[] = [
    { name: "name", displayName: "Items" },
    { name: "description", displayName: "Description" },
    { name: "day_of_week", displayName: "Day" },
    { name: "start_time", displayName: "Time" },
    { name: "show", displayName: "Availability" },
    { name: "location_ids", displayName: "Locations" },
    { name: "action", displayName: "" },
  ];
  const getLocations = (schedule: CreateCategoryScheduleType) => {
    if (schedule?.all_locations) {
      return <span>All Locations</span>;
    }

    if (
      Array.isArray(schedule?.location_ids) &&
      schedule?.location_ids?.length
    ) {
      const result = locations
        .map((l) => {
          if (schedule?.location_ids?.includes(l.location_id)) {
            return l.name;
          }
        })
        .filter(Boolean);
      if (result.toString().length > 40) {
        const modalData = locations
          .map((l) => {
            if (schedule.location_ids?.includes(l.location_id)) {
              return {
                name: l.name,
                address: `${l.address?.addressLine1} ${l.address?.locality}, ${l.address?.administrativeDistrictLevel1}`,
              };
            }
          })
          .filter(Boolean);
        return (
          <span>
            {truncateText(result.toString(), 40)}{" "}
            <span
              className="cursor-pointer font-semibold text-pd-blue-500"
              role="presentation"
              onClick={() =>
                locationsInfoController.openModal({
                  name: schedule?.name,
                  image: "",
                  locationNames: modalData,
                })
              }
            >
              Show more
            </span>
          </span>
        );
      }

      return <span>{result.toString()}</span>;
    }
  };
  return (
    <div className="w-full p-4">
      <div className="flex items-center justify-between pb-6">
        <h1 className="text-xl font-medium">Category schedules</h1>
        {categoryScheduleList && categoryScheduleList?.length > 0 && (
          <Button
            isDisabled={!createCategorySchedulesPermissions}
            onClick={() => createScheduleController.openModal()}
          >
            <span>Create Schedule</span>
          </Button>
        )}
      </div>
      {categoryScheduleList && categoryScheduleList?.length < 1 ? (
        <Card>
          <div className="flex w-full justify-center py-4 text-center">
            <div className="flex w-[25rem] flex-col">
              <span className="font-medium sm:text-lg md:text-xl">
                Create a schedule
              </span>
              <p className="pt-4 text-sm text-pd-gray-550">
                If some of your products are not consistently available, you
                have the option to establish a personalized schedule indicating
                when those products will be accessible.
              </p>
              <div className="pt-5">
                <Button
                  isDisabled={!createCategorySchedulesPermissions}
                  onClick={() => createScheduleController.openModal()}
                >
                  Create a schedule
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <div className="rounded-md border-1 border-pd-gray-200 bg-white shadow-[0_1px_4px_rgb(0,0,0,0.2)]">
          <div className="flex w-full justify-end p-2 shadow-[0px_-1px_0px_0px_#E1E3E5_inset]">
            <Tooltip color="foreground" showArrow content="Refresh">
              <div>
                <Button
                  onClick={() => {
                    void queryClient.invalidateQueries({
                      queryKey: ["category_schedules"],
                    });
                  }}
                  isLoading={isFetching}
                  isDisabled={isFetching}
                  className="min-w-12 gap-0 rounded-md  px-1 text-black"
                  size="md"
                  variant="bordered"
                  color="default"
                  isIconOnly
                >
                  <RefreshIcon />
                </Button>
              </div>
            </Tooltip>
          </div>
          {categoryId && (
            <div className="flex items-center gap-3 p-2 shadow-[0px_-1px_0px_0px_#E1E3E5_inset]">
              <div className="rounded-sm bg-[#E4E5E7] px-2 py-1">
                Filtered for ‘{categoryName}’ only
              </div>
              <span
                className="cursor-pointer text-[#2C6ECB]"
                onClick={() => {
                  void router.replace(`/dashboard/category-schedules`);
                }}
                role="presentation"
              >
                Clear all filters
              </span>
            </div>
          )}

          <Table<DataType, CreateCategoryScheduleType>
            fields={tableHead}
            tableData={[]}
            sections={groupedSchedule}
            isLoading={isPlaceholderData}
            enableSectionList
            total={(categoryScheduleList?.length ?? 0) / 7}
            limit={LIMIT}
            customHeaderBg="bg-[#FAFBFB]"
            hideScrollBar
            keyId="product_id"
            thClass="py-3"
            sectionTitleClass={"pl-4"}
            valign="top"
            builder={(field, schedule) => {
              const list = schedule?.days_of_week?.map((day, index) => {
                const startTime = day.start_time
                  ? `${format(
                      parse(String(day?.start_time), "HH:mm", new Date()),
                      "h:mm a",
                    )} - `
                  : "All day";

                const endTime = day.end_time
                  ? format(
                      parse(String(day?.end_time), "HH:mm", new Date()),
                      "h:mm a",
                    )
                  : "";
                return <div key={index}>{`${startTime}${endTime}`}</div>;
              });
              const availability = schedule?.days_of_week?.map((day, index) => {
                return (
                  <p key={index}>
                    {day?.show ? (
                      <span className="rounded-full bg-[#AEE9D1] px-2 py-1 text-sm font-normal text-[#202223]">
                        Shown
                      </span>
                    ) : (
                      <span className="rounded-full  bg-[#e67a5a] px-4 py-1 text-sm font-normal text-[#202223]">
                        Hide
                      </span>
                    )}
                  </p>
                );
              });
              const days = schedule?.days_of_week?.map((day, index) => {
                return <p key={index}>{DAYS_OF_THE_WEEK[day?.day]}</p>;
              });

              switch (field.name) {
                case "name":
                  return <div className="min-w-[100px]">{schedule.name}</div>;
                case "description":
                  return <div>{schedule.description}</div>;
                case "day_of_week":
                  return <div className="flex flex-col gap-2">{days}</div>;
                case "start_time":
                  return (
                    <div className="flex min-w-[140px] flex-col gap-2">
                      {list}
                    </div>
                  );
                case "show":
                  return (
                    <div className="flex flex-col gap-2">{availability}</div>
                  );
                case "location_ids":
                  return (
                    <div className="min-w-[140px]">
                      {getLocations(schedule)}
                    </div>
                  );
                case "action":
                  return (
                    <Dropdown
                      disabledKeys={
                        !updateCategorySchedulesPermissions
                          ? ["edit", "delete"]
                          : []
                      }
                    >
                      <DropdownItem
                        key={"edit"}
                        onPress={() => {
                          if (
                            !canUserMutate(
                              schedule?.location_ids ?? [],
                              schedule?.all_locations,
                            )
                          ) {
                            return toast.error(
                              "Insufficient permissions to edit this schedule",
                            );
                          }
                          if (schedule) {
                            createScheduleController.openModal({
                              schedule: schedule,
                            });
                          }
                        }}
                      >
                        Edit
                      </DropdownItem>
                      <DropdownItem
                        key={"delete"}
                        className="text-[#D72C0D]"
                        onPress={() => {
                          deleteScheduleModalController.openModal({
                            scheduleIds: schedule?.ids ?? [],
                          });
                        }}
                      >
                        Delete
                      </DropdownItem>
                    </Dropdown>
                  );
                default:
                  return "";
              }
            }}
          />
        </div>
      )}
      <LocationListModal controller={locationsInfoController} />

      {createScheduleController.isOpen && (
        <CreateEditSchedule controller={createScheduleController} />
      )}
      <ConfirmationModal
        isOpen={deleteScheduleModalController.isOpen}
        onOpenChange={deleteScheduleModalController.onOpenChange}
        onClose={deleteScheduleModalController.closeModal}
        title="Delete schedule"
        successButtonLoader={deleteSchedule.isPending}
        isDisabled={deleteSchedule.isPending}
        handleSubmit={deleteScheduleHandler}
      >
        <h1 className="py-4 text-sm">
          Are you sure you want to delete this schedule?
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default CategorySchedules;
