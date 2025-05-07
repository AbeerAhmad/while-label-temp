import {
  Button,
  cn,
  Popover as NextPopover,
  PopoverContent,
  PopoverProps as DefaultPopoverProps,
  PopoverTrigger,
} from "@nextui-org/react";
import React, { FC } from "react";
import { HexAlphaColorPicker, HexColorInput } from "react-colorful";

import EyeDropper from "../EyeDropper";

type PopoverPickerProps = {
  baseClass?: string; // The main popover slot, it wraps the popover content.
  triggerClass?: string; // The popover trigger slot, it has small styles to ensure the trigger works correctly.
  backdropClass?: string; //  The backdrop slot, it contains the backdrop styles.
  arrowClass?: string; // The arrow slot, it wraps the popover arrow, the placement of the arrow is based on the popover placement, e.g. data-[placement=top]:....
  buttonClass?: string; // The button of the popover.
  PopoverContentClassName?: string;
  setColorHex: (value: string) => void;
  colorHex: string;
  isDisabled?: boolean;
  isIconOnly?: boolean;
} & Omit<DefaultPopoverProps, "children">;

const PopoverPicker: FC<PopoverPickerProps> = ({
  baseClass = "w-full",
  triggerClass = "",
  backdropClass = "",
  arrowClass = "",
  buttonClass = "",
  PopoverContentClassName = "gap-3 p-4",
  isDisabled = false,
  setColorHex,
  colorHex,
  isIconOnly,
  ...otherProps
}) => {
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
          isIconOnly={isIconOnly}
          isDisabled={isDisabled}
          radius="sm"
          className={cn(
            "w-full !opacity-100 border border-[#AEB4B9]",
            buttonClass,
          )}
          style={{ backgroundColor: colorHex }}
        />
      </PopoverTrigger>
      <PopoverContent className={PopoverContentClassName}>
        <HexAlphaColorPicker
          className="p-0"
          color={colorHex}
          onChange={setColorHex}
        />
        <div className="flex flex-row">
          <div className="">
            <EyeDropper
              onSelectColor={(color) => setColorHex(color)}
              buttonClass=""
              width="min-w-[42px]"
              height="min-h-[42px]"
            />
          </div>

          <HexColorInput
            width={100}
            prefixed
            alpha
            className="rounded-md"
            color={colorHex}
            onChange={setColorHex}
          />
        </div>
      </PopoverContent>
    </NextPopover>
  );
};

export default PopoverPicker;
