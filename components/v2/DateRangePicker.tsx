import "react-datepicker/dist/react-datepicker.css";

import {
  Button,
  Listbox,
  ListboxItem,
  Popover as NextPopover,
  PopoverContent,
  PopoverProps as DefaultPopoverProps,
  PopoverTrigger,
} from "@nextui-org/react";
import {
  endOfDay,
  endOfMonth,
  endOfWeek,
  endOfYear,
  isEqual,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from "date-fns";
import React, { FC, useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import { IoIosArrowDown } from "react-icons/io";

import { DATE_RANGE_OPTIONS } from "@/config/constants";
import { DateRangeOption } from "@/types";

type DateRangeProps = {
  baseClass?: string; // The main popover slot, it wraps the popover content.
  triggerClass?: string; // The popover trigger slot, it has small styles to ensure the trigger works correctly.
  backdropClass?: string; //  The backdrop slot, it contains the backdrop styles.
  arrowClass?: string; // The arrow slot, it wraps the popover arrow, the placement of the arrow is based on the popover placement, e.g. data-[placement=top]:....
  PopoverContentClassName?: string;
  isDisabled?: boolean;
  startDate: Date | null;
  endDate: Date | null;
  setStartDate: (date: Date | null) => void;
  setEndDate: (date: Date | null) => void;
  initialSelectedRange?: DateRangeOption;
} & Omit<DefaultPopoverProps, "children">;

const DateRangePicker: FC<DateRangeProps> = ({
  baseClass = "w-full",
  triggerClass = "",
  backdropClass = "",
  arrowClass = "",
  PopoverContentClassName = "p-0 gap-3",
  isDisabled = false,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  initialSelectedRange,
  ...otherProps
}) => {
  const [selectedRange, setSelectedRange] = useState<DateRangeOption>(
    initialSelectedRange ? initialSelectedRange : DATE_RANGE_OPTIONS[0],
  );

  const calculateDateRange = (option: DateRangeOption) => {
    const today = new Date();
    let start: Date | null;
    let end: Date | null;

    switch (option.key) {
      case "all_time":
        start = null;
        end = null;
        break;
      case "today":
        start = startOfDay(today);
        end = endOfDay(today);
        break;
      case "yesterday":
        start = startOfDay(subDays(today, 1));
        end = endOfDay(subDays(today, 1));
        break;
      case "this_week":
        start = startOfWeek(today, { weekStartsOn: 1 });
        end = endOfWeek(today, { weekStartsOn: 1 });
        break;
      case "last_week":
        start = startOfWeek(subWeeks(today, 1), { weekStartsOn: 1 });
        end = endOfWeek(subWeeks(today, 1), { weekStartsOn: 1 });
        break;
      case "this_month":
        start = startOfMonth(today);
        end = endOfMonth(today);
        break;
      case "last_month":
        start = startOfMonth(subMonths(today, 1));
        end = endOfMonth(subMonths(today, 1));
        break;
      case "this_year":
        start = startOfYear(today);
        end = endOfYear(today);
        break;
      case "last_year":
        start = startOfYear(subYears(today, 1));
        end = endOfYear(subYears(today, 1));
        break;
      default:
        start = today;
        end = today;
    }
    return { start, end };
  };
  const onChange = (dates: [Date, null]) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);

    // Check if the selected dates match any predefined range

    let matchingRange = DATE_RANGE_OPTIONS.find((option) => {
      const { start: rangeStart, end: rangeEnd } = calculateDateRange(option);
      return (
        isEqual(startOfDay(start || new Date()), rangeStart || new Date()) &&
        isEqual(endOfDay(end || new Date()), rangeEnd || new Date())
      );
    });

    // If no predefined range matches, set to custom
    if (!matchingRange) {
      matchingRange = DATE_RANGE_OPTIONS.find(
        (option) => option.key === "custom",
      );
    }

    if (matchingRange) {
      setSelectedRange(matchingRange);
    }
  };

  useEffect(() => {
    if (selectedRange.key !== "custom") {
      const { start, end } = calculateDateRange(selectedRange);
      setStartDate(start);
      setEndDate(end);
    }
  }, [selectedRange]);

  return (
    <NextPopover
      classNames={{
        base: `${baseClass}`,
        trigger: `${triggerClass}`,
        backdrop: `${backdropClass}`,
        arrow: `${arrowClass}`,
      }}
      {...otherProps}
    >
      <PopoverTrigger>
        <Button
          variant="bordered"
          color="default"
          className={"m-0 flex size-full justify-between border-none px-0"}
          isDisabled={isDisabled}
          radius="sm"
        >
          <div className={"flex size-full flex-col items-start"}>
            <div className="flex w-full items-center justify-between rounded-small border-medium border-default-200 px-4 py-2 text-[#202223]">
              {selectedRange.label}
              <IoIosArrowDown color="#5C5F62" />
            </div>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className={PopoverContentClassName}>
        <div>
          <div className="flex flex-col sm:flex-row">
            <div className="w-80 rounded-small border-small border-default-200 sm:w-32 dark:border-default-100">
              <Listbox
                items={DATE_RANGE_OPTIONS}
                aria-label="Dynamic Actions"
                disallowEmptySelection
                color={"primary"}
                variant={"flat"}
                classNames={{
                  list: "sm:flex-col flex-row flex-wrap",
                }}
                itemClasses={{
                  base: [
                    "rounded-md",
                    "transition-opacity",
                    "data-[hover=true]:bg-[#F2F7FE]",
                    "data-[hover=true]:text-black",
                    "data-[selectable=true]:focus:bg-[#F2F7FE]",
                    "data-[focus-visible=true]:ring-[#F2F7FE]",
                  ],
                }}
                selectionMode="single"
                selectedKeys={[selectedRange.key]}
                onSelectionChange={(selectedKey) => {
                  const selectedOption = Array.from(selectedKey)[0] as string;
                  setSelectedRange(
                    DATE_RANGE_OPTIONS.filter(
                      (value) => value.key === selectedOption,
                    )[0],
                  );
                }}
              >
                {(item) => (
                  <ListboxItem
                    classNames={{
                      title: "font-medium",
                      base: "sm:w-full w-[6rem]",
                    }}
                    key={item.key}
                  >
                    {item.label}
                  </ListboxItem>
                )}
              </Listbox>
            </div>
            <div className="px-2 py-4">
              <DatePicker
                disabled={isDisabled}
                selected={startDate}
                onChange={onChange}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                inline
              />
            </div>
          </div>
        </div>
        <style>
          {`
        .react-datepicker{
            border:none
        }
        .react-datepicker__header{
           background-color: white !important;
           border-bottom: none;
        }
        .react-datepicker__current-month {
          font-weight: 400 !important;
          font-size: 0.875rem !important;
          font-style: normal !important;
        }
        .react-datepicker__day-names{
          padding: 0.625rem 0.5rem;
        }
        .react-datepicker__day--range-start{
          border-radius: 6.1875rem 0rem 0rem 6.1875rem !important;
          background:  #2C6ECB !important;
          color:white !important;
        }
        .react-datepicker__day--range-start:hover{
          border-radius: 6.1875rem 0rem 0rem 6.1875rem !important;
          background:  #2C6ECB !important;
          color:white
        }
        .react-datepicker__day--selecting-range-start{
          border-radius: 6.1875rem 0rem 0rem 6.1875rem !important;
          background:  #2C6ECB !important;
        }
        .react-datepicker__day--in-range{
          background: #F2F7FE;
          color: black;
          border-radius: 0;
        }
        .react-datepicker__day--in-range:hover{
          background: #2C6ECB;
          color: white;
          border-radius: 0;
        }
        .react-datepicker__day--range-end{
          border-radius: 0rem 6.1875rem 6.1875rem 0rem;
          background:  #2C6ECB !important;
          color:white
        }
        .react-datepicker__day--range-end:hover{
          border-radius: 0rem 6.1875rem 6.1875rem 0rem;
          background:  #2C6ECB !important;
          color:white
        }
        .react-datepicker__day--selecting-range-end{
          border-radius: 0rem 6.1875rem 6.1875rem 0rem !important;
          background:  #2C6ECB !important;
        }

        .react-datepicker__day--in-selecting-range{
          border-radius: 0;
        }

        .react-datepicker__day-name {
          color: #6D7175;
        }
        .react-datepicker__day{
          margin: 0;
          width: 2.3rem;
          height: 2rem;
        }
        .react-datepicker__day--keyboard-selected.react-datepicker__day--in-range{
            background-color: #F2F7FE;
        }
        .react-datepicker__day--keyboard-selected{
            background-color: white;
        }
        .react-datepicker-popper {
          z-index: 50;
        }
             `}
        </style>
      </PopoverContent>
    </NextPopover>
  );
};

export default DateRangePicker;
