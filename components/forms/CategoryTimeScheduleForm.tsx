import { Divider } from "@nextui-org/react";
import React, { ChangeEvent, FC } from "react";

import { ClientCategoryHours } from "@/types/CategorySchedule";

import { DAYS_OF_THE_WEEK } from "../../config/constants";
import { useTimeInputValidation } from "../../hooks/useTimeInputValidation";
import {
  formatTimeInput,
  validateClientHours,
} from "../../utils/timeMask/timeFormatter";
import TimeInput from "../Time/TimeInput";
import Checkbox from "../v2/Checkbox";
import Radio from "../v2/Radio";
import RadioGroup from "../v2/RadioGroup";

type TimeScheduleProp = {
  timesSchedule: ClientCategoryHours[];
  setTimesSchedule: React.Dispatch<React.SetStateAction<ClientCategoryHours[]>>;
};

const CategoryTimeScheduleForm: FC<TimeScheduleProp> = ({
  timesSchedule,
  setTimesSchedule,
}) => {
  const handleFormChange = (
    id: string,
    event: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>,
  ) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const updatedHours = useTimeInputValidation(event, id, timesSchedule);
    setTimesSchedule(updatedHours as ClientCategoryHours[]);
  };

  const handleUpdate = (day: string, type: "all_day" | "show") => {
    const updatedTimes = timesSchedule.map((item) =>
      item.day === day
        ? {
            ...item,
            [type]: !item[type],
            ...(type === "all_day" && {
              error: null,
              start_time: "12:00",
              end_time: "11:59",
            }),
          }
        : item,
    );
    setTimesSchedule(updatedTimes);
  };

  const handleBlur = (
    id: string,
    event: ChangeEvent<HTMLInputElement>,
    type?: "start_time" | "end_time",
  ) => {
    event.target.placeholder = "00:00";
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const updatedHours = useTimeInputValidation(event, id, timesSchedule).map(
      (dataToBeEdited) => {
        if (dataToBeEdited.id === id) {
          dataToBeEdited.touched = true;
          const value = formatTimeInput(event.target.value);
          if (type === "start_time") {
            dataToBeEdited.start_time = value;
          } else if (type === "end_time") {
            dataToBeEdited.end_time = value;
          }
          dataToBeEdited.error = validateClientHours(id, timesSchedule);
        }
        return dataToBeEdited;
      },
    );
    setTimesSchedule(updatedHours as ClientCategoryHours[]);
  };

  return (
    <div className="w-full overflow-hidden rounded-md border-pd-gray-450 lg:border">
      <div className="my-4 hidden w-full flex-col justify-between border border-pd-gray-450 pt-3 lg:my-0 lg:flex lg:flex-row lg:border-none lg:pb-4 lg:pt-0">
        <div className="flex w-full border-pd-gray-450 bg-[#FAFBFB] px-2 lg:w-[30%] lg:border-b lg:py-2 xl:w-[30%]">
          <div className="flex items-center">Day</div>
        </div>
        <div className="w-full border-pd-gray-450 bg-[#FAFBFB] lg:border lg:border-r-0 lg:border-t-0 lg:py-2">
          <div className="pl-3">Time</div>
        </div>
        <div className="flex w-full border-pd-gray-450 bg-[#FAFBFB] px-2 lg:w-1/2 lg:border lg:border-r-0 lg:border-t-0 lg:py-2 xl:w-2/5">
          <div className="flex items-center">Available</div>
        </div>
      </div>
      {DAYS_OF_THE_WEEK.map((day, i) => {
        const time =
          timesSchedule?.find((item) => item?.day === day) || timesSchedule[0];
        return (
          <div
            key={i}
            className={`my-4 flex w-full flex-col justify-between rounded-md border border-pd-gray-450 pt-3 lg:my-0 lg:flex-row lg:border-none lg:pt-0 ${
              day !== "Saturday" ? "lg:pb-4" : ""
            }`}
          >
            <div
              className={`flex w-full border-pd-gray-450 px-2 lg:w-[30%] lg:border-y xl:w-[30%] ${
                day === "Saturday" ? "lg:border-b-0" : ""
              }`}
            >
              <div className="flex items-center text-sm">{day}</div>
            </div>
            <div className="w-full">
              <div
                className={`border-pd-gray-450 lg:border lg:border-r-0 ${
                  day === "Saturday" ? "lg:border-b-0" : ""
                }`}
              >
                <div
                  className={`flex w-full flex-col justify-between md:pl-8  lg:flex-row lg:items-center lg:justify-normal`}
                >
                  <div className="mr-5 mt-1 py-2  pl-2">
                    <Checkbox
                      isSelected={time?.all_day}
                      onValueChange={() => handleUpdate(day, "all_day")}
                    >
                      <div className="text-sm">All business hours</div>
                    </Checkbox>
                  </div>
                  {!time?.all_day && (
                    <div className="flex justify-between">
                      <div className="flex flex-wrap">
                        <TimeInput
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
                          }`}
                        />
                        <select
                          name="start_time_period"
                          onChange={(event) => handleFormChange(time.id, event)}
                          value={time.start_time_period}
                          className={`rounded-lg border-0 text-sm focus:border-0 focus:ring-0 ${
                            time.error ? "text-red-400" : ""
                          }`}
                        >
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                      </div>
                      <div className="flex flex-wrap">
                        <TimeInput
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
                          } `}
                        />
                        <select
                          name="end_time_period"
                          onChange={(event) => handleFormChange(time.id, event)}
                          value={time.end_time_period}
                          className={`rounded-lg border-0 text-sm focus:border-0 focus:ring-0 ${
                            time.error ? "text-red-400" : ""
                          }`}
                        >
                          <option value="PM">PM</option>
                          <option value="AM">AM</option>
                        </select>
                      </div>
                    </div>
                  )}
                  <Divider className="mx-3 lg:hidden" />
                </div>
                {time.touched && time.error && (
                  <p className="px-7 pb-2 text-sm text-red-400">{time.error}</p>
                )}
              </div>
            </div>
            <div
              className={`my-3 flex w-full border-pd-gray-450 px-2 lg:my-0 lg:w-1/2 lg:border-y lg:border-l xl:w-2/5 ${
                day === "Saturday" ? "lg:border-b-0" : ""
              }`}
            >
              <div className="flex items-center">
                <RadioGroup
                  value={time?.show ? "show" : "hide"}
                  onValueChange={() => handleUpdate(day, "show")}
                >
                  <div className="flex gap-6">
                    <Radio value={"show"} labelClass="text-normal mt-1">
                      Yes
                    </Radio>
                    <Radio value={"hide"} labelClass="text-normal mt-1">
                      No
                    </Radio>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryTimeScheduleForm;
