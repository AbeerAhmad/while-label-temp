import { Divider } from "@nextui-org/react";
import type { FC } from "react";
import React from "react";
import { BiSquareRounded } from "react-icons/bi";
import { BsFillCheckSquareFill } from "react-icons/bs";

import InfoBanner from "@/components/InfoBanner";
import TimeInput from "@/components/Time/TimeInput";
import Accordion from "@/components/v2/Accordion";
import Checkbox from "@/components/v2/Checkbox";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import Input from "@/components/v2/Input";
import Modal from "@/components/v2/Modal";
import Table from "@/components/v2/Table";
import { DAYS_OF_THE_WEEK } from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetLocations from "@/hooks/queries/locations/useGetLocations";
import { useFilteredLocations } from "@/hooks/useFilteredLocations";
import { usePrepTimeManagement } from "@/hooks/usePrepTimeManagement";
import usePermissions from "@/hooks/v2/usePermissions";
import useSkeleton from "@/hooks/v2/useSkeleton";
import { PageLayout, User } from "@/types";
import { getFromLocalStorage } from "@/utils";

type prepTimeTableType = {
  day: string;
  time: string;
  locations: string;
  prepTime: string;
  key: string;
};

const prepTimeTableColumns = [
  {
    key: "day",
    label: "Day",
  },
  {
    key: "time",
    label: "Time",
  },
  {
    key: "locations",
    label: "Locations",
  },
  {
    key: "prepTime",
    label: "Prep time",
  },
  {
    key: "action",
    label: "",
  },
];

const PrepTime: FC & PageLayout = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const { data: { locations } = { locations: [] } } = useGetLocations();
  const filteredLocations = useFilteredLocations(locations);
  const showAllLocationsOption = filteredLocations.length === locations.length;

  const skeleton = useSkeleton();
  const { hasPermission } = usePermissions(user);

  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );

  const {
    prepTimes,
    editPrepTime,
    setAllDay,
    setActiveTime,
    setPrepTime,
    activeTime,
    prepTime,
    allDay,
    loading,
    daysOfWeek,
    prepTimeAllLocations,
    prepTimeLocations,
    prepTimeLoaded,
    deletePrepTimeController,
    resetPrepTimeStates,
    isOpenPrepTime,
    onOpenPrepTime,
    onOpenChangePrepTime,
    onClosePrepTime,
    prepTimeTableData,
    HandleActiveTimeChange,
    handleEditPrepTime,
    handleDaysSelect,
    handleDeletePrepTime,
    handlePrepTimeAllLocation,
    handlePrepTimeLocation,
    handlePrepTimeSubmit,
  } = usePrepTimeManagement(locations);

  const onOpenChangePrepTimeAction = (isOpen: boolean) => {
    if (!isOpen) {
      resetPrepTimeStates();
    }
    onOpenChangePrepTime();
  };

  const handleEditActionPrepTime = (values: prepTimeTableType) => {
    const { key } = values;

    const [prepTime] = prepTimes.filter(
      (value) => value.preparation_time_id === key,
    );
    handleEditPrepTime(prepTime);
  };

  const handleDeleteActionPrepTime = (values: prepTimeTableType) => {
    const { key } = values;
    const [prepTime] = prepTimes.filter(
      (value) => value.preparation_time_id === key,
    );

    deletePrepTimeController.openModal(prepTime);
  };

  return (
    <>
      <div className=" pt-2  md:pt-0">
        {prepTimeLoaded ? (
          <Accordion className="bg-white" title={"Prep time"}>
            <div className="pt-2">
              <InfoBanner
                title="The system will automatically select the longest available preparation time when various options are present."
                message="When multiple options are available, the system will automatically choose the longest preparation time, provided it surpasses the existing preparation times; otherwise, it defaults to ASAP."
                className="bg-[#EBF9FC] py-4 text-sm font-normal"
                innerClass="px-4"
                iconColor={"#2C6ECB"}
                filled={true}
              />
            </div>
            <div className="py-4">
              {prepTimeTableData.length > 0 && (
                <Table
                  removeWrapper
                  className="overflow-x-auto"
                  columns={prepTimeTableColumns}
                  rows={prepTimeTableData}
                  handleEditAction={handleEditActionPrepTime}
                  handleDeleteAction={handleDeleteActionPrepTime}
                  isActionDisabled={!updateOperationalTimesPermissions}
                  editButtonCyKey="prep_time_edit"
                  deleteButtonCyKey="prep_time_delete"
                />
              )}
            </div>

            <Modal
              isDismissable={false}
              handleSubmit={handlePrepTimeSubmit}
              placement="top"
              title="Add prep time"
              size="3xl"
              openButtonLabel="Add prep time"
              successButtonLoader={loading}
              onClose={onClosePrepTime}
              successButtonLabel={editPrepTime.isEditMode ? "Update" : "Save"}
              isDisabled={!updateOperationalTimesPermissions || loading}
              isOpenButtonDisabled={!updateOperationalTimesPermissions}
              scrollBehavior="inside"
              isOpen={isOpenPrepTime}
              onOpen={onOpenPrepTime}
              onOpenChange={onOpenChangePrepTimeAction}
              openButtonCyLabel="create_prep_time_btn"
              successDataCy="submit_prep_time"
            >
              <div className="">
                <div className="flex flex-col gap-4 pb-4">
                  <h2 className="text-xl font-medium">Prep time</h2>
                  <div className="text-md flex items-center gap-2">
                    <p className="pr-2"> Set prep time for all locations to</p>
                    <div className="max-w-20">
                      <Input
                        inputWrapperClass={"!px-0"}
                        inputClass="text-center !px-0"
                        name="preptime"
                        step={5}
                        min={0}
                        type="number"
                        dataCyKey="prep_time_input"
                        disabled={!updateOperationalTimesPermissions}
                        value={`${prepTime}`}
                        onValueChange={(value) => setPrepTime(Number(value))}
                      />
                    </div>
                    <p>mins</p>
                  </div>
                </div>
                <Divider />
                <div className="py-3">
                  <h2 className="text-xl font-medium">Days</h2>
                  <div className="flex flex-wrap items-start gap-5 py-4">
                    {DAYS_OF_THE_WEEK.map((day, index) => {
                      return (
                        <button
                          data-cy={`day_btn_${index}`}
                          disabled={!updateOperationalTimesPermissions}
                          key={index}
                          className={`flex w-11 items-center justify-center rounded-md border border-pd-gray-300 px-5 py-2 font-normal  ${
                            daysOfWeek.includes(index)
                              ? "bg-[#F2F7FE] ring-2  ring-[#0171EA]"
                              : "bg-white"
                          } `}
                          onClick={() => {
                            handleDaysSelect(index);
                          }}
                        >
                          {day[0]}
                        </button>
                      );
                    })}
                  </div>
                  <Divider />
                </div>
                <div className="pb-6 pt-3">
                  <h2 className="py-2 text-xl font-medium">Time</h2>
                  <div
                    className={`flex flex-col justify-between gap-4 md:flex-row`}
                  >
                    <div className="flex w-full items-center">
                      <div className="w-full">
                        <p className="pr-4 text-sm font-normal">Start time:</p>
                        <div className="flex justify-between rounded-md border border-pd-gray-300 p-2">
                          <TimeInput
                            data-cy="start_time"
                            autoComplete="off"
                            placeholder="Start"
                            disabled={
                              activeTime?.disabled ||
                              !updateOperationalTimesPermissions
                            }
                            value={activeTime?.start_time}
                            onFocus={(e) => (e.target.placeholder = "00:00")}
                            onBlur={(e) => (e.target.placeholder = "Start")}
                            onChange={(e) => HandleActiveTimeChange(e)}
                            type="text"
                            name="start_time"
                            id="start_time"
                            className={`text-md border-0 p-0 placeholder:text-pd-gray-500 focus:ring-0 ${
                              activeTime.error ? "text-red-400" : ""
                            } ${
                              activeTime?.disabled
                                ? "cursor-not-allowed text-pd-gray-400"
                                : ""
                            }`}
                          />
                          <select
                            data-cy="start_time_period"
                            name="start_time_period"
                            onChange={(e) => HandleActiveTimeChange(e)}
                            disabled={
                              activeTime?.disabled ||
                              !updateOperationalTimesPermissions
                            }
                            value={activeTime?.start_time_period}
                            className={`text-md rounded-lg border-0 p-0 pl-2 pr-7 focus:border-0  focus:ring-0 ${
                              activeTime.error ? "text-red-400" : ""
                            } ${
                              activeTime?.disabled
                                ? "cursor-not-allowed text-pd-gray-400"
                                : ""
                            }`}
                          >
                            <option value="PM" data-cy="AM">
                              PM
                            </option>
                            <option value="AM" data-cy="PM">
                              AM
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex w-full items-center">
                      <div className="w-full">
                        <p className="pr-4 text-sm font-normal">End time:</p>
                        <div className="flex justify-between rounded-md border border-pd-gray-300 p-2">
                          <TimeInput
                            data-cy="end_time"
                            autoComplete="off"
                            disabled={
                              activeTime?.disabled ||
                              !updateOperationalTimesPermissions
                            }
                            onChange={(e) => HandleActiveTimeChange(e)}
                            placeholder="End"
                            value={activeTime?.end_time}
                            onFocus={(e) => (e.target.placeholder = "00:00")}
                            onBlur={(e) => (e.target.placeholder = "End")}
                            type="text"
                            name="end_time"
                            id="end_time"
                            className={`text-md border-0 p-0 placeholder:text-pd-gray-500 focus:ring-0 ${
                              activeTime.error ? "text-red-400" : ""
                            } ${
                              activeTime?.disabled
                                ? "cursor-not-allowed text-pd-gray-400"
                                : ""
                            }`}
                          />
                          <select
                            data-cy="end_time_period"
                            name="end_time_period"
                            value={activeTime?.end_time_period}
                            disabled={
                              activeTime?.disabled ||
                              !updateOperationalTimesPermissions
                            }
                            onChange={(e) => HandleActiveTimeChange(e)}
                            className={`text-md rounded-lg border-0 p-0 pl-2 pr-7 focus:border-0  focus:ring-0 ${
                              activeTime.error ? "text-red-400" : ""
                            } ${
                              activeTime?.disabled
                                ? "cursor-not-allowed text-pd-gray-400"
                                : ""
                            }`}
                          >
                            <option value="PM" data-cy="AM">
                              PM
                            </option>
                            <option value="AM" data-cy="PM">
                              AM
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`cursor-pointer" flex min-w-fit items-end py-1`}
                    >
                      {allDay ? (
                        <BsFillCheckSquareFill
                          data-cy="deselect_all_day"
                          onClick={() => {
                            setAllDay(false);
                            setActiveTime({
                              ...activeTime,
                              start_time: "12:00",
                              end_time: "11:59",
                              disabled: false,
                            });
                          }}
                          className="cursor-pointer"
                          color={"#0171EA"}
                          size="22px"
                        />
                      ) : (
                        <BiSquareRounded
                          data-cy="select_all_day"
                          onClick={() => {
                            setAllDay(true);
                            setActiveTime({
                              ...activeTime,
                              start_time: "",
                              end_time: "",
                              disabled: true,
                            });
                          }}
                          className="cursor-pointer"
                          color="#DBDBDB"
                          size="22px"
                        />
                      )}
                      <h2 className="text-md pl-2">All day</h2>
                    </div>
                  </div>
                  {activeTime.error && (
                    <p className="px-7 pb-2 text-sm text-red-400">
                      {activeTime.error}
                    </p>
                  )}
                </div>
                <Divider />
                <div className="flex flex-col gap-2 pt-6">
                  <h2 className="py-2 text-xl font-medium">Locations</h2>
                  {showAllLocationsOption && (
                    <Checkbox
                      data-cy="select_all_locations"
                      isSelected={prepTimeAllLocations}
                      id="prepTimeAllLocations"
                      isDisabled={!updateOperationalTimesPermissions}
                      onClick={handlePrepTimeAllLocation}
                    >
                      All locations
                    </Checkbox>
                  )}

                  {filteredLocations.map((location, index) => (
                    <Checkbox
                      data-cy={`location_${index}`}
                      isSelected={prepTimeLocations?.includes(
                        location.location_id,
                      )}
                      key={location.location_id}
                      onClick={() =>
                        handlePrepTimeLocation(location.location_id)
                      }
                    >
                      {location.name}
                    </Checkbox>
                  ))}
                </div>
              </div>
            </Modal>
          </Accordion>
        ) : (
          skeleton.list()
        )}
      </div>
      <ConfirmationModal
        title="Delete prep time"
        onOpen={deletePrepTimeController.openModal}
        isOpen={deletePrepTimeController.isOpen}
        onOpenChange={deletePrepTimeController.onOpenChange}
        onClose={deletePrepTimeController.closeModal}
        handleSubmit={handleDeletePrepTime}
        confirmButtonCyLabel="confirm_delete_prep_time"
      >
        <h1 className="py-4">
          Are you sure you want to delete this prep time?
        </h1>
      </ConfirmationModal>
    </>
  );
};

export default PrepTime;
