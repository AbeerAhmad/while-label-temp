import React, { FC } from "react";

import Input from "./Input";
import Select from "./Select";

type InputWithSelectProps = {
  data: {
    key: string;
    value: string;
    label: string;
  }[];
  value: string | number;
  selectedKeys?: string;
  errorMessage?: string;
  onSelectChange?: React.ChangeEventHandler<HTMLSelectElement> | undefined;
  onChange?:
    | (React.ChangeEventHandler<HTMLElement> &
        React.ChangeEventHandler<HTMLInputElement>)
    | undefined;
  onBlur?:
    | (React.FocusEventHandler<HTMLElement> &
        React.FocusEventHandler<HTMLInputElement> &
        ((e: React.FocusEvent<Element, Element>) => void))
    | undefined;
  name?: string;
  id?: string;
  type?: string;
  min?: number;
  label?: string;
  isDisabled?: boolean;
  maxLength?: number;
  minLength?: number;
  placeholder?: string;
  inputWrapperClass?: string;
  dataCyKey?: string;
};

const InputWithSelect: FC<InputWithSelectProps> = ({
  value,
  data,
  selectedKeys,
  errorMessage,
  onChange,
  onSelectChange,
  onBlur,
  maxLength,
  minLength,
  placeholder,
  inputWrapperClass,
  dataCyKey = "select_item",
  ...otherProps
}) => {
  return (
    <Input
      inputWrapperClass={`pl-0 ${String(inputWrapperClass)}`}
      inputClass="pl-0"
      value={String(value)}
      startContent={
        <div className="w-10 px-0">
          <Select
            disallowEmptySelection
            variant="bordered"
            aria-label="InputWithSelect"
            baseClass="w-13"
            popoverContentClass="w-fit"
            valueClass="pl-2.5"
            triggerClass="shadow-none rounded-none border-none  p-0"
            listboxWrapperClass="min-w-full"
            size="sm"
            data={data}
            onChange={onSelectChange}
            selectedKeys={selectedKeys ? [selectedKeys] : undefined}
            data-cy={dataCyKey}
          />
        </div>
      }
      onChange={onChange}
      onBlur={onBlur}
      maxLength={maxLength}
      minLength={minLength}
      errorMessage={errorMessage}
      placeholder={placeholder}
      {...otherProps}
    />
  );
};
export default InputWithSelect;
