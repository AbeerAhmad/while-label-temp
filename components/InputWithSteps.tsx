import type { FunctionComponent, InputHTMLAttributes } from "react";
import React, { useState } from "react";

type InputProps = InputHTMLAttributes<HTMLElement> & {
  errMsg?: string | null;
  suffix?: string;
  leftSign?: string;
  step: number;
  zeroPlaceholder?: string;
  setValue: React.Dispatch<React.SetStateAction<any>>;
  inputDataCy?: string;
  disabled?: boolean;
};

const InputWithSteps: FunctionComponent<InputProps> = ({
  errMsg,
  id,
  className = "p-0 w-16",
  step = 1,
  setValue,
  type,
  disabled = false,
  inputDataCy,
  ...otherProps
}) => {
  const [focused, setFocused] = useState(false);
  const onFocus = () => setFocused(true);
  const onBlur = () => setFocused(false);

  const SelectIcon = (
    <svg width="20" height="22" xmlns="http://www.w3.org/2000/svg">
      <g className="layer">
        <g id="select_minor">
          <g id="Icon">
            <path
              data-cy="increment"
              className="cursor-pointer"
              onClick={() =>
                setValue((prev: number) => {
                  return prev + step;
                })
              }
              d="m13.87,8.47l-7.74,0c-0.95,0 -1.47,-1.16 -0.88,-1.94l3.87,-5.21c0.45,-0.61 1.32,-0.61 1.77,0l3.87,5.21c0.58,0.78 0.07,1.94 -0.88,1.94z"
              fill="#5C5F62"
              id="svg_1"
            />
            <path
              data-cy="decrement"
              className="cursor-pointer"
              onClick={() =>
                setValue((prev: number) => {
                  if (prev === 0) return 0;
                  return prev - step;
                })
              }
              d="m6.13,12.27l7.74,0c0.95,0 1.47,1.14 0.88,1.92l-3.87,5.23c-0.45,0.61 -1.32,0.61 -1.77,0l-3.87,-5.23c-0.58,-0.78 -0.07,-1.92 0.88,-1.92z"
              fill="#5C5F62"
              id="svg_2"
            />
          </g>
        </g>
      </g>
    </svg>
  );

  return (
    <div
      className={`flex items-center px-3 py-2 ${
        errMsg ? "is-danger" : "border border-[#AEB4B9]"
      } ${focused ? "bg-pd-gray-20" : ""} rounded-md`}
    >
      <input
        data-cy={inputDataCy}
        id={id}
        onFocus={onFocus}
        onBlur={onBlur}
        type={type}
        disabled={disabled}
        {...otherProps}
        className={`text-md border-none bg-transparent font-normal placeholder:text-base placeholder:text-pd-gray-300 focus:outline-none focus:ring-0 ${
          className ? className : ""
        }`}
      />
      {!disabled && SelectIcon}
      {errMsg ? (
        <div className="text-xs text-pd-danger-500">{errMsg}</div>
      ) : null}
    </div>
  );
};

export default InputWithSteps;
