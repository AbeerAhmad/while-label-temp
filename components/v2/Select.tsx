import {
  Select as NextSelect,
  SelectItem,
  SelectProps as DefaultSelectProps,
} from "@nextui-org/react";
import React, { FC, ReactNode } from "react";

import InfoBanner from "../InfoBanner";

type DataType = {
  key: string;
  value: string;
  label: ReactNode;
};

type SelectProps = {
  baseClass?: string; // The main wrapper of the select. This wraps the rest of the slots.
  labelClass?: string; // The label of the select.
  mainWrapperClass?: string; // Wraps the helperWrapper and the trigger slots.
  triggerClass?: string; // The trigger of the select. This wraps the label the inner wrapper and the selector icon.
  innerWrapperClass?: string; //The wrapper of the select content. This wraps the start/end content and the select value.
  selectorIconClass?: string; // The selector icon of the select. This is the icon that rotates when the select is open (data-open).
  valueClass?: string; // The select value. This is also the slot that wraps the renderValue function result.
  listboxWrapperClass?: string; // The wrapper of the listbox. This wraps the listbox component, this slot is used on top of the scroll shadow component.
  listboxClass?: string; // The listbox component. This is the component that wraps the select items.
  popoverContentClass?: string; // The popover content slot. Use this to modify the popover content styles.
  helperWrapperClass?: string; // The wrapper of the helper text. This wraps the helper text and the error message.
  descriptionClass?: string; // The description of the select.
  errorMessageClass?: string; // The error message of the select.
  data: DataType[];
  children?: ReactNode;
  selectItemCyLabel?: string;
  itemsStartContent?: { [key: string]: ReactNode };
} & Omit<DefaultSelectProps, "children">;

const Select: FC<SelectProps> = ({
  baseClass = "",
  variant = "bordered",
  labelClass = "font-normal",
  mainWrapperClass = "",
  triggerClass = "shadow-none bg-white border border-pd-gray-300 data-[focus=true]:border-pd-gray-300 data-[hover=true]:border-foreground",
  innerWrapperClass = "",
  selectorIconClass = "",
  valueClass = "",
  listboxWrapperClass = "",
  listboxClass = "",
  popoverContentClass = "",
  helperWrapperClass = "",
  descriptionClass = "",
  errorMessageClass = "",
  labelPlacement = "outside",
  radius = "sm",
  errorMessage = "",
  data,
  itemsStartContent,
  selectItemCyLabel,
  ...otherProps
}) => {
  const errorColor = "!bg-[#FFF4F4]";

  return (
    <NextSelect
      variant={variant}
      listboxProps={{
        itemClasses: {
          base: [
            "rounded-md",
            "transition-opacity",
            "data-[hover=true]:bg-[#F2F7FE]",
            "data-[selectable=true]:focus:bg-[#F2F7FE]",
            "data-[focus-visible=true]:ring-[#F2F7FE]",
          ],
        },
      }}
      radius={radius}
      errorMessage={
        errorMessage && (
          <InfoBanner
            message={String(errorMessage)}
            iconColor="#D72C0D"
            filled
          />
        )
      }
      isInvalid={errorMessage ? true : false}
      labelPlacement={labelPlacement}
      {...otherProps}
      classNames={{
        base: `${baseClass}`,
        label: `${labelClass}`,
        mainWrapper: `${mainWrapperClass}`,
        trigger: `${triggerClass} ${errorMessage ? errorColor : ""}`,
        innerWrapper: `${innerWrapperClass}`,
        selectorIcon: `${selectorIconClass} `,
        value: `${valueClass}`,
        listboxWrapper: `${listboxWrapperClass}`,
        listbox: `${listboxClass}`,
        popoverContent: `${popoverContentClass}`,
        helperWrapper: `${helperWrapperClass}`,
        description: `${descriptionClass}`,
        errorMessage: `${errorMessageClass}`,
      }}
    >
      {data.map((item, index) => (
        <SelectItem
          key={item.key}
          value={item.value || item.key}
          data-cy={`${selectItemCyLabel ?? "select_item"}_${index}`}
          startContent={itemsStartContent?.[item?.key]}
          className="capitalize"
        >
          {item.label}
        </SelectItem>
      ))}
    </NextSelect>
  );
};

export default Select;
