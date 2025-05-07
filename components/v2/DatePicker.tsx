import "react-datepicker/dist/react-datepicker.css";

import React, { FC } from "react";
import CustomDatePicker, { ReactDatePickerProps } from "react-datepicker";

const DatePicker: FC<ReactDatePickerProps> = (props) => {
  return (
    <>
      <CustomDatePicker {...props} />
      <style>
        {`
          .react-datepicker {
            border: none;
            border-radius: 0.5rem;
            background: #FFF;
            box-shadow: 0px 8px 20px -4px rgba(23, 24, 24, 0.12), 0px 3px 6px -3px rgba(23, 24, 24, 0.08);
          }
          .react-datepicker__header {
            background-color: white !important;
            border-bottom: none;
          }
          .react-datepicker__current-month {
            font-weight: 400 !important;
            font-size: 0.875rem !important;
            font-style: normal !important;
          }
          .react-datepicker__day-names {
            padding: 0.625rem 0.5rem;
          }
          .react-datepicker__day-name {
            color: #6D7175;
          }
          .react-datepicker__day{
            margin: 0;
            width: 2rem;
          }
          .react-datepicker__day--selected{
            background-color: #2C6ECB
          }
          li.react-datepicker__time-list-item--selected{
            background-color: #2C6ECB !important
          }
          .react-datepicker-popper {
            z-index: 50;
          }
          .react-datepicker__navigation--years {
            background: none;
            line-height: 1.7rem;
            text-align: center;
            cursor: pointer;
            padding: 0;
            border: 0.45rem solid transparent;
            z-index: 1;
            height: 10px;
            width: 10px;
            text-indent: -999em;
            overflow: hidden;
            position: relative;
            display: block;
            margin-left: auto;
            margin-right: auto;
          }

          .react-datepicker__navigation--years.react-datepicker__navigation--years-upcoming {
            top: -4px;
            border-bottom-color: #ccc;
          }

          .react-datepicker__navigation--years.react-datepicker__navigation--years-previous {
            top: 4px;
            border-top-color: #ccc;
          }

        `}
      </style>
    </>
  );
};

export default DatePicker;
