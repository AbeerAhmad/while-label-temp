import classNames from "classnames";
import React from "react";
import { HexAlphaColorPicker, HexColorInput } from "react-colorful";

import { replaceAll } from "@/utils";

import Title from "../PageHeader";
import Spacer from "../Spacer";
interface Props {
  selectedColor: string;
  setSelectedColor: (hexvalue: string) => void;
  title: string;
  ResetHandler?: () => void;
  showReset?: boolean;
  isDisabled?: boolean;
}
export default function ColorPiker({
  title,
  selectedColor,
  setSelectedColor,
  ResetHandler,
  showReset = false,
  isDisabled = false,
}: Props) {
  return (
    <div>
      <div className="flex justify-between">
        <Title
          content={title}
          className={classNames(
            "!text-base font-medium text-[#202223] leading-6",
          )}
        />
        {showReset && (
          <p
            className="cursor-pointer text-sm font-normal text-[#2C6ECB]"
            onClick={ResetHandler}
            role="presentation"
          >
            Reset
          </p>
        )}
      </div>
      <Spacer height={10} mdheight={10} />
      <div className="rounded-lg border-1 border-[#BABFC3] p-5">
        <HexAlphaColorPicker
          className="colorPikerDimension p-0"
          color={selectedColor}
          onChange={setSelectedColor}
        />
        <HexColorInput
          prefixed
          alpha
          className="mt-3 !w-full rounded-md"
          color={selectedColor}
          onChange={setSelectedColor}
          disabled={isDisabled}
          data-cy={replaceAll(title)}
        />
      </div>
    </div>
  );
}
