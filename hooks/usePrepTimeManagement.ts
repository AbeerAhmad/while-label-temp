import { useDisclosure } from "@nextui-org/react";
import { format, parse } from "date-fns";
import { useEffect, useState } from "react";
import * as Yup from "yup";

import sessionConfig from "@/config/session";

import { DAYS_OF_THE_WEEK } from "../config/constants";
import serverApi from "../lib/apiInstances/serverApi";
import { Location, PreparationTimeType, User } from "../types";
import { getErrorMessage, getFromLocalStorage } from "../utils";
import { convertTime12to24 } from "../utils/timeMask/timeFormatter";
import { prepTimeSchema } from "../validations/prepTime";
import { useTimeInputValidation } from "./useTimeInputValidation";
import useModal from "./v2/useModal";
import usePermissions from "./v2/usePermissions";
import useToast from "./v2/useToast";

const InitialDataActiveTime = {
  start_time: "12:00",
  end_time: "11:59",
  error: null,
  start_time_period: "AM",
  end_time_period: "PM",
};

interface ActiveTimeType {
  start_time: string;
  end_time: string;
  start_time_period: string;
  end_time_period: string;
  error: string | null;
  disabled?: boolean;
}

type prepTimeTableType = {
  day: string;
  time: string;
  locations: string;
  prepTime: string;
  key: string;
};

export const usePrepTimeManagement = (locations: Location[]) => {
  const storeId = getFromLocalStorage<string>(sessionConfig.activeStore);
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const { hasPermission, canUserMutate } = usePermissions(user);
  const updateOperationalTimesPermissions = hasPermission(
    "operationalTimes:update",
  );

  const [loading, setLoading] = useState(false);
  const [prepTimeLoaded, setPrepTimeLoaded] = useState(false);
  const [prepTimes, setPrepTimes] = useState<PreparationTimeType[]>([]);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  const [allDay, setAllDay] = useState<boolean>(false);
  const [activeTime, setActiveTime] = useState<ActiveTimeType>(
    InitialDataActiveTime,
  );
  const [prepTimeAllLocations, setPrepTimeAllLocations] =
    useState<boolean>(false);
  const [prepTimeLocations, setPrepTimeLocations] = useState<string[]>([]);
  const [prepTime, setPrepTime] = useState<number>(0);

  const [editPrepTime, setEditPrepTime] = useState({
    isEditMode: false,
    preparation_time_id: "",
  });
  const [prepTimeTableData, setPrepTimeTableData] = useState<
    prepTimeTableType[]
  >([]);

  const {
    isOpen: isOpenPrepTime,
    onOpen: onOpenPrepTime,
    onOpenChange: onOpenChangePrepTime,
    onClose: onClosePrepTime,
  } = useDisclosure();

  const deletePrepTimeController = useModal<PreparationTimeType>();
  const toast = useToast();

  const getPrepTimes = async () => {
    if (storeId) {
      const { data } = await serverApi.get(
        `/stores/${String(storeId)}/preparation-times`,
      );
      if (data?.preparation_times) {
        setPrepTimes(data.preparation_times as PreparationTimeType[]);
      }
      setPrepTimeLoaded(true);
    }
  };

  useEffect(() => {
    void getPrepTimes();
  }, []);

  const getLocationsForPrepTime = (location_ids: string[]) => {
    return location_ids
      ?.map((locationId: string) => {
        const location = locations.find(
          (loc) => loc.location_id === locationId,
        );
        return location ? location.name : null;
      })
      .filter(Boolean);
  };

  const handleDaysSelect = (index: number) => {
    if (daysOfWeek.includes(index)) {
      setDaysOfWeek(daysOfWeek.filter((i) => i !== index));
    } else {
      setDaysOfWeek([...daysOfWeek, index]);
    }
  };

  const HandleActiveTimeChange = (
    event:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    if (!allDay) {
      const hours = [{ id: "1", ...activeTime }];
      // eslint-disable-next-line react-hooks/rules-of-hooks
      const { id, ...data } = useTimeInputValidation(event, "1", hours)[0];
      if (data && id) {
        setActiveTime(data);
      }
    }
  };

  const handlePrepTimeAllLocation = () => {
    setPrepTimeAllLocations(!prepTimeAllLocations);
    setPrepTimeLocations(
      prepTimeAllLocations ? [] : locations.map((l) => l.location_id),
    );
  };

  const handlePrepTimeLocation = (locationId: string) => {
    setPrepTimeLocations((prevSelected) =>
      prevSelected.includes(locationId)
        ? prevSelected.filter((id) => id !== locationId)
        : [...prevSelected, locationId],
    );

    setPrepTimeAllLocations((prevSelectAll) =>
      prepTimeLocations.includes(locationId) ? false : prevSelectAll,
    );
  };

  const handleEditPrepTime = (prepTime: PreparationTimeType) => {
    if (!updateOperationalTimesPermissions) {
      return toast.error("Insufficient permissions to edit prep time");
    }
    const {
      all_day,
      start_time,
      end_time,
      preparation_time_id,
      all_locations,
      location_ids,
      days_of_week,
      prep_time_in_minutes,
    } = prepTime;

    if (!canUserMutate(location_ids ?? [], all_locations)) {
      return toast.error("Insufficient location permission scope ");
    }

    const formatTime = (time: string) =>
      format(parse(time, "HH:mm:ss", new Date()), "h:mm a");

    const formatedStartTime = all_day ? " AM" : formatTime(start_time);
    const formatedEndTime = all_day ? " PM" : formatTime(end_time);

    setActiveTime({
      start_time: formatedStartTime.split(" ")[0],
      start_time_period: formatedStartTime.split(" ")[1],
      end_time: formatedEndTime.split(" ")[0],
      end_time_period: formatedEndTime.split(" ")[1],
      error: null,
      disabled: all_day,
    });

    setEditPrepTime({
      isEditMode: true,
      preparation_time_id,
    });

    setPrepTimeLocations(
      all_locations ? locations.map((l) => l.location_id) : location_ids,
    );
    setAllDay(all_day);
    setPrepTimeAllLocations(all_locations);
    setDaysOfWeek(days_of_week);
    setPrepTime(prep_time_in_minutes);
    onOpenPrepTime();
  };

  const handleDeletePrepTime = async () => {
    if (!updateOperationalTimesPermissions) {
      return toast.error("Insufficient permissions to delete prep time");
    }

    if (
      !canUserMutate(
        deletePrepTimeController?.modalData?.location_ids ?? [],
        deletePrepTimeController?.modalData?.all_locations,
      )
    ) {
      return toast.error("Insufficient location permission scope ");
    }

    try {
      if (deletePrepTimeController.modalData?.preparation_time_id && storeId) {
        setLoading(true);
        await serverApi.delete(
          `/stores/${String(storeId)}/preparation-times/${String(
            deletePrepTimeController.modalData?.preparation_time_id,
          )}`,
        );
        await getPrepTimes();
        setLoading(false);
        toast.success("Prep time deleted");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    } finally {
      deletePrepTimeController.closeModal();
    }
  };

  const handlePrepTimeSubmit = async () => {
    if (activeTime.error) {
      onClosePrepTime();
      toast.error("Validation error, your data has invalid times.");
      return;
    }

    if (!updateOperationalTimesPermissions) {
      return toast.error("Insufficient permissions to create/update prep time");
    }

    if (!canUserMutate(prepTimeLocations ?? [], prepTimeAllLocations)) {
      return toast.error("Insufficient location permission scope ");
    }

    const payload = {
      location_ids: prepTimeAllLocations ? null : prepTimeLocations,
      all_day: allDay,
      all_locations: prepTimeAllLocations,
      days_of_week: daysOfWeek.sort(),
      start_time: allDay
        ? null
        : convertTime12to24(
            `${activeTime.start_time} ${activeTime.start_time_period}`,
          ),
      end_time: allDay
        ? null
        : convertTime12to24(
            `${activeTime.end_time} ${activeTime.end_time_period}`,
          ),
      prep_time_in_minutes: prepTime,
    };

    try {
      setLoading(true);
      await prepTimeSchema.validate(payload);
      if (editPrepTime.isEditMode) {
        await serverApi.put(
          `/stores/${String(storeId)}/preparation-times/${
            editPrepTime.preparation_time_id
          }`,
          payload,
        );
        await getPrepTimes();
        toast.success("Prep time edited");
      } else {
        await serverApi.post(
          `/stores/${String(storeId)}/preparation-times`,
          payload,
        );
        await getPrepTimes();
        toast.success("Prep time added");
      }
      resetPrepTimeStates();
      setLoading(false);
    } catch (error) {
      if (error instanceof Yup.ValidationError) {
        toast.error(error.errors[0]);
      } else {
        toast.error(getErrorMessage(error));
      }
      setLoading(false);
    } finally {
      onClosePrepTime();
    }
  };

  const resetPrepTimeStates = () => {
    setDaysOfWeek([]);
    setAllDay(false);
    setActiveTime(InitialDataActiveTime);
    setPrepTimeAllLocations(false);
    setPrepTimeLocations([]);
    setPrepTime(0);
    setEditPrepTime({ isEditMode: false, preparation_time_id: "" });
    onClosePrepTime();
  };

  const transformPrepTimeData = () => {
    const data = prepTimes.map((prepTime) => {
      const day =
        prepTime.days_of_week.length === 7
          ? "Everyday"
          : prepTime.days_of_week
              .map((index) => DAYS_OF_THE_WEEK[index])
              .join(", ");

      const startTime = prepTime.start_time
        ? `${format(
            parse(String(prepTime?.start_time), "HH:mm:ss", new Date()),
            "h:mm a",
          )} - `
        : "All day";

      const endTime = prepTime.end_time
        ? format(
            parse(String(prepTime?.end_time), "HH:mm:ss", new Date()),
            "h:mm a",
          )
        : "";

      const time = `${startTime}${endTime}`;

      const locations = prepTime.all_locations
        ? "All locations"
        : `${prepTime.location_ids.length} location${
            prepTime.location_ids.length > 1 ? "s" : ""
          }`;

      const prepTimeValue =
        prepTime.prep_time_in_minutes === 0
          ? "ASAP"
          : `${prepTime.prep_time_in_minutes} mins`;

      return {
        day,
        time,
        locations,
        prepTime: prepTimeValue,
        key: prepTime.preparation_time_id,
      };
    });

    setPrepTimeTableData(data);
  };

  useEffect(() => {
    const allSelected =
      locations.length > 0 && prepTimeLocations?.length === locations.length;
    setPrepTimeAllLocations(allSelected);
  }, [prepTimeLocations]);

  useEffect(() => {
    if (prepTimes) {
      transformPrepTimeData();
    }
  }, [prepTimes]);

  return {
    prepTimes,
    getPrepTimes,
    daysOfWeek,
    setDaysOfWeek,
    allDay,
    setAllDay,
    activeTime,
    setActiveTime,
    prepTimeAllLocations,
    setPrepTimeAllLocations,
    prepTimeLocations,
    setPrepTimeLocations,
    prepTime,
    setPrepTime,
    editPrepTime,
    setEditPrepTime,
    deletePrepTimeController,
    loading,
    prepTimeLoaded,
    isOpenPrepTime,
    onOpenPrepTime,
    onOpenChangePrepTime,
    onClosePrepTime,
    prepTimeTableData,
    handlePrepTimeSubmit,
    handleDeletePrepTime,
    resetPrepTimeStates,
    getLocationsForPrepTime,
    handleDaysSelect,
    HandleActiveTimeChange,
    handlePrepTimeAllLocation,
    handlePrepTimeLocation,
    handleEditPrepTime,
  };
};
