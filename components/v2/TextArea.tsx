import {
  Textarea as NextTextarea,
  TextAreaProps as DefaultProps,
} from "@nextui-org/react";
import React, { FC, InputHTMLAttributes } from "react";

import { replaceAll } from "@/utils";

import InfoBanner from "../InfoBanner";

type TextAreaProps = InputHTMLAttributes<HTMLElement> &
  DefaultProps & {
    baseClass?: string; // Input wrapper, it handles alignment, placement, and general appearance.
    labelClass?: string; // Label of the textarea, it is the one that is displayed above, inside or left of the textarea.
    inputWrapperClass?: string; // Wraps the label (when it is inside) and the innerWrapper.
    inputClass?: string; // The textarea input element.
    descriptionClass?: string; // The description of the textarea.
    errorMessageClass?: string; // The error message of the textarea.
    dataCyKey?: string; // The data-cy key for e2e testing.
    showCharCountIndicator?: boolean; // Show the character count indicator.
  };

const TextArea: FC<TextAreaProps> = ({
  variant = "bordered",
  labelPlacement = "outside",
  color = "primary",
  minRows = 6,
  radius = "sm",
  placeholder = "",
  baseClass = "",
  labelClass = "font-normal text-[#202223]",
  inputWrapperClass = "",
  inputClass = "",
  descriptionClass = "",
  errorMessageClass = "",
  errorMessage = "",
  disableAnimation = true,
  label,
  dataCyKey,
  showCharCountIndicator,
  ...otherProps
}) => {
  const errorColor = "!bg-[#FFF4F4]";
  const renderCharacterCount = () => {
    if (showCharCountIndicator && otherProps?.maxLength) {
      return (
        <span className="text-sm text-pd-gray-550">
          {String(otherProps.value).length}/{otherProps?.maxLength}
        </span>
      );
    }
  };
  return (
    <NextTextarea
      variant={variant}
      minRows={minRows}
      disableAnimation={disableAnimation}
      labelPlacement={labelPlacement}
      endContent={
        <>
          {renderCharacterCount()}
          {otherProps?.endContent}
        </>
      }
      errorMessage={
        errorMessage && (
          <InfoBanner
            message={String(errorMessage)}
            iconColor="#D72C0D"
            filled
          />
        )
      }
      label={label}
      radius={radius}
      isInvalid={errorMessage ? true : false}
      color={color}
      placeholder={placeholder}
      classNames={{
        base: `${String(baseClass)}`,
        label: `${String(labelClass)}`,
        inputWrapper: `shadow-none ${String(inputWrapperClass)} ${
          errorMessage ? errorColor : ""
        }`,
        input: `border-none focus-visible:ring-0 ${String(
          inputClass,
        )} px-0 text-black`,
        description: `${String(descriptionClass)}`,
        errorMessage: `${String(errorMessageClass)}`,
      }}
      data-cy={
        dataCyKey
          ? dataCyKey
          : typeof label === "string"
            ? replaceAll(`textarea ${label}`)
            : null
      }
      {...otherProps}
    />
  );
};
export default TextArea;
