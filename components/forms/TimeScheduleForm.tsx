import { cn } from "@nextui-org/react";
import React, { ChangeEvent, FC, useEffect, useState } from "react";
import { CiSquarePlus, CiSquareRemove } from "react-icons/ci";
import { v4 as uuidv4 } from "uuid";

import { DAYS_OF_THE_WEEK } from "../../config/constants";
import { useTimeInputValidation } from "../../hooks/useTimeInputValidation";
import { ClientLocationHours } from "../../types/Location";
import { ProductScheduleTimesType } from "../../types/ProductSchedule";
import { getHours } from "../../utils/timeMask/getHours";
import {
  formatTimeInput,
  timeConvert12to24,
  validateClientHours,
} from "../../utils/timeMask/timeFormatter";
import {
  getHourTemplate,
  timeScheduleInitialState,
} from "../../utils/timeMask/timeInitialState";
import TimeInput from "../Time/TimeInput";
import Checkbox from "../v2/Checkbox";

type TimeScheduleProp = {
  times?: ProductScheduleTimesType[];
  handleSelectedDays?: React.Dispatch<React.SetStateAction<string[]>>;
  handleTimesChange: React.Dispatch<
    React.SetStateAction<ClientLocationHours[]>
  >;
  disableInput?: boolean;
};

const TimeScheduleForm: FC<TimeScheduleProp> = ({
  times,
  handleTimesChange,
  handleSelectedDays,
  disableInput,
}) => {
  const [timesSchedule, setTimesSchedule] = useState<ClientLocationHours[]>(
    timeScheduleInitialState,
  );
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  const handleFormChange = (
    id: string,
    event:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const hours = timesSchedule;
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const data = useTimeInputValidation(event, id, hours);

    const dataToBeEdited = data.find((obj) => obj.id === id);

    if (dataToBeEdited) {
      dataToBeEdited.touched = true;
      const idx = data.findIndex((obj) => obj.id === id);

      if (idx > -1) {
        data.splice(idx, 1, dataToBeEdited);
      }
    }
    setTimesSchedule(data);
  };

  const handleSelect = (day: string) => {
    if (disableInput) {
      return;
    }

    if (selectedDays.includes(day)) {
      const times = [...timesSchedule];
      const dateIndex = times.filter((i) => i.day == day)[0].dateIndex;
      const filteredData = times.filter((i) => i.day !== day);

      setSelectedDays(selectedDays.filter((i) => i !== day));
      setTimesSchedule([...filteredData, getHourTemplate(day, dateIndex)]);
      return;
    }

    setSelectedDays([...selectedDays, day]);
  };

  const handleBlur = (
    id: string,
    event: ChangeEvent<HTMLInputElement>,
    type?: "start_time" | "end_time",
  ) => {
    event.target.placeholder = "00:00";
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const data = [...useTimeInputValidation(event, id, timesSchedule)];
    const dataToBeEdited = data.find((obj) => obj.id === id);

    if (dataToBeEdited) {
      dataToBeEdited.touched = true;

      const value = formatTimeInput(event.target.value);
      if (type === "start_time") {
        dataToBeEdited.start_time = value;
      } else if (type === "end_time") {
        dataToBeEdited.end_time = value;
      }

      dataToBeEdited.error = validateClientHours(id, data);

      const idx = data.findIndex((obj) => obj.id === id);

      if (idx > -1) {
        data.splice(idx, 1, dataToBeEdited);
      }
    }

    setTimesSchedule(data);
  };

  const removeFields = (id: string, day: string) => {
    const sameDayObjects = timesSchedule.filter((date) => date.day === day);
    if (sameDayObjects.length > 1) {
      let data = [...timesSchedule];
      data = data.filter((obj) => obj.id !== id);
      setTimesSchedule(data);
    } else {
      let data: string[] = [...selectedDays];
      data = data.filter((i) => i !== day);
      const times = [...timesSchedule];
      const dateIndex = times.filter((i) => i.day == day)[0].dateIndex;
      const filteredData = times.filter((i) => i.day !== day);

      setSelectedDays(data);
      setTimesSchedule([...filteredData, getHourTemplate(day, dateIndex)]);
    }
  };

  const addFields = (date: string, dateIndex: number) => {
    setTimesSchedule([...timesSchedule, getHourTemplate(date, dateIndex)]);
  };

  useEffect(() => {
    timeScheduleInitialState.forEach((time) => {
      if (time.start_time.length > 0) time.start_time = "";
      if (time.end_time.length > 0) time.end_time = "";
      time.start_time_period = "AM";
      time.end_time_period = "PM";
    });

    if (times && times?.length > 0) {
      let filteredData: ClientLocationHours[] = [];
      const timesFromServer = times.map((item) => {
        const localDate = timesSchedule.find(
          (element) => element.dateIndex === item.day,
        );

        const time = timeScheduleInitialState.find(
          (obj) => obj.dateIndex === item.day,
        );

        if (time) {
          filteredData = timeScheduleInitialState.filter(
            (item) => item.id !== time.id,
          );
          return {
            id: uuidv4(),
            day: localDate?.day,
            dateIndex: localDate?.dateIndex,
            start_time: timeConvert12to24(item.start_time).slice(0, 5),
            end_time: timeConvert12to24(item.end_time).slice(0, 5),
            start_time_period: timeConvert12to24(item.start_time).slice(5),
            end_time_period: timeConvert12to24(item.end_time).slice(5),
            touched: false,
            error: "",
          };
        }

        return null;
      });

      const iterableResult = [
        ...(timesFromServer as ClientLocationHours[]),
        ...filteredData,
      ];
      const result = getHours(iterableResult);
      setTimesSchedule(result);
    } else {
      setTimesSchedule(timeScheduleInitialState);
    }
  }, [times]);

  useEffect(() => {
    const data: string[] = [...selectedDays];
    timesSchedule.map((item) => {
      if (item.start_time?.length && item.end_time?.length) {
        data.push(item.day);
      }
    });
    const uniqueData = new Set<string>(data);
    setSelectedDays(Array.from(uniqueData));

    handleTimesChange(timesSchedule);
  }, [timesSchedule]);

  useEffect(() => {
    handleSelectedDays?.(selectedDays);
  }, [selectedDays]);

  return (
    <div>
      <div className="w-full rounded-md border-pd-gray-450 lg:border">
        {DAYS_OF_THE_WEEK.map((day, i) => (
          <div
            key={i}
            className={cn(
              "w-full flex pt-3 lg:pt-0 lg:border-none border border-pd-gray-450 my-4 lg:my-0 lg:flex-row flex-col justify-between",
              {
                "lg:pb-4": day !== "Saturday",
              },
            )}
          >
            <div
              className={cn(
                "xl:w-[20%] lg:w-[30%] w-full flex lg:border-y border-pd-gray-450 px-2",
                {
                  "lg:border-t-0": day === "Sunday",
                  "lg:border-b-0": day === "Saturday",
                },
              )}
            >
              <div className="flex items-center">
                <Checkbox
                  isDisabled={disableInput}
                  isSelected={selectedDays.includes(day)}
                  onValueChange={() => handleSelect(day)}
                >
                  {day}
                </Checkbox>
              </div>
            </div>
            <div className="w-full">
              {timesSchedule
                .filter((time) => time.day === day)
                .map((time, index, arr) => (
                  <div
                    key={time.id}
                    className={cn(
                      "lg:border lg:border-r-0 border-pd-gray-450",
                      {
                        "lg:border-b-0": day === "Saturday",
                        "lg:border-t-0": day === "Sunday" || index > 0,
                      },
                    )}
                  >
                    <div
                      key={time.id}
                      className={`flex w-full items-center justify-between md:pl-8 lg:justify-normal`}
                    >
                      <div className="flex flex-wrap">
                        <TimeInput
                          disabled={
                            !selectedDays.includes(time.day) || disableInput
                          }
                          placeholder="Open"
                          onFocus={(e) => (e.target.placeholder = "00:00")}
                          onBlur={(e) => handleBlur(time.id, e, "start_time")}
                          onChange={(event) => handleFormChange(time.id, event)}
                          autoComplete="off"
                          type="text"
                          value={time?.start_time}
                          name="start_time"
                          id="start_time"
                          className={`w-[4.4rem] border-0 py-3 text-sm placeholder:text-pd-gray-500 focus:ring-0 ${
                            time.error ? "text-red-400" : ""
                          } ${
                            disableInput
                              ? "cursor-not-allowed text-pd-gray-400"
                              : ""
                          }`}
                        />
                        <select
                          name="start_time_period"
                          disabled={disableInput}
                          onChange={(event) => handleFormChange(time.id, event)}
                          value={time.start_time_period}
                          className={`rounded-lg border-0 text-sm focus:border-0 focus:ring-0 ${
                            time.error ? "text-red-400" : ""
                          } ${
                            disableInput
                              ? "cursor-not-allowed text-pd-gray-400"
                              : ""
                          }`}
                        >
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                      </div>

                      <div className="flex flex-wrap">
                        <TimeInput
                          disabled={
                            !selectedDays.includes(time.day) || disableInput
                          }
                          autoComplete="off"
                          placeholder="Close"
                          value={time.end_time}
                          onFocus={(e) => (e.target.placeholder = "00:00")}
                          onBlur={(e) => handleBlur(time.id, e, "end_time")}
                          onChange={(event) => handleFormChange(time.id, event)}
                          type="text"
                          name="end_time"
                          id="end_time"
                          className={`w-[4.4rem] border-0 py-3 text-sm placeholder:text-pd-gray-500 focus:ring-0  ${
                            time.error ? "text-red-400" : ""
                          } ${
                            disableInput
                              ? "cursor-not-allowed text-pd-gray-400"
                              : ""
                          }`}
                        />
                        <select
                          name="end_time_period"
                          disabled={disableInput}
                          onChange={(event) => handleFormChange(time.id, event)}
                          value={time.end_time_period}
                          className={`rounded-lg border-0 text-sm focus:border-0 focus:ring-0 ${
                            time.error ? "text-red-400" : ""
                          } ${
                            disableInput
                              ? "cursor-not-allowed text-pd-gray-400"
                              : ""
                          }`}
                        >
                          <option value="PM">PM</option>
                          <option value="AM">AM</option>
                        </select>
                      </div>

                      {!disableInput && (
                        <div className="px-2 lg:pl-10">
                          {selectedDays.includes(time.day) && (
                            <div className="flex flex-wrap gap-2">
                              {arr.length - 1 === index && (
                                <button
                                  onClick={() =>
                                    addFields(time.day, time.dateIndex)
                                  }
                                  disabled={disableInput}
                                  className="disabled:cursor-not-allowed"
                                >
                                  <CiSquarePlus
                                    color="#5C5F62"
                                    className="rounded-md"
                                    size={30}
                                  />
                                </button>
                              )}

                              <button
                                onClick={() => removeFields(time.id, time.day)}
                                disabled={disableInput}
                                className="disabled:cursor-not-allowed"
                              >
                                <CiSquareRemove
                                  color="#5C5F62"
                                  className="rounded-md"
                                  size={30}
                                />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {time.touched && time.error && (
                      <p className="px-7 pb-2 text-sm text-red-400">
                        {time.error}
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimeScheduleForm;
