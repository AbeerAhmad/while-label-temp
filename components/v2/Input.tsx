import {
  Input as NextInput,
  InputProps as DefaultProps,
} from "@nextui-org/react";
import Image from "next/image";
import React, {
  forwardRef,
  InputHTMLAttributes,
  ReactNode,
  useState,
} from "react";

import { replaceAll } from "@/utils";

import InfoBanner from "../InfoBanner";

type InputProps = InputHTMLAttributes<HTMLElement> &
  DefaultProps & {
    baseClass?: string; // Input wrapper, it handles alignment, placement, and general appearance.
    labelClass?: string; // Label of the input, it is the one that is displayed above, inside or left of the input.
    mainWrapperClass?: string; // Wraps the inputWrapper when position is outside / outside-left.
    inputWrapperClass?: string; // Wraps the label (when it is inside) and the innerWrapper.
    innerWrapperClass?: string; // Wraps the input, the startContent and the endContent.
    inputClass?: string; // The input element.
    clearButtonClass?: string; // The clear button, it is at the end of the input.
    helperWrapperClass?: string; // Wraps the description and the errorMessage.
    descriptionClass?: string; // The description of the input.
    errorMessageClass?: string; // The error message of the input.
    isPassword?: boolean;
    showCharCountIndicator?: boolean;
    dataCyKey?: string;
  };

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    variant = "bordered",
    labelPlacement = "outside",
    isPassword = false,
    radius = "sm",
    color = "primary",
    placeholder = "",
    baseClass = "",
    labelClass = "font-normal text-[#202223]",
    mainWrapperClass = "",
    inputWrapperClass = "",
    innerWrapperClass = "",
    inputClass = "",
    clearButtonClass = "",
    helperWrapperClass = "",
    descriptionClass = "",
    errorMessageClass = "text-[#D72C0D]",
    endContent = "",
    errorMessage = "",
    showCharCountIndicator = false,
    maxLength = undefined,
    type,
    dataCyKey,
    label,
    ...otherProps
  },
  ref,
) {
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => setIsVisible(!isVisible);
  const renderCharacterCount = () => {
    if (showCharCountIndicator && maxLength) {
      return (
        <span className="text-sm text-pd-gray-550">
          {String(otherProps.value).length}/{maxLength}
        </span>
      );
    }
  };

  const endIcon = (
    <button
      className="focus:outline-none"
      type="button"
      onClick={toggleVisibility}
    >
      {isVisible ? (
        <Image
          src="/svg/eye.svg"
          alt="eye icon"
          width={22}
          height={0}
          style={{
            cursor: "pointer",
          }}
        />
      ) : (
        <Image
          src="/svg/eye-slash.svg"
          alt="eye-slash icon"
          width={22}
          height={0}
          style={{
            cursor: "pointer",
          }}
        />
      )}
    </button>
  );

  const errorColor = "!bg-[#FFF4F4]";

  return (
    <NextInput
      variant={variant}
      type={isPassword ? (isVisible ? "text" : "password") : type}
      labelPlacement={labelPlacement}
      endContent={
        isPassword ? (
          endIcon
        ) : (
          <>
            {renderCharacterCount()}
            {endContent}
          </>
        )
      }
      label={label}
      errorMessage={
        errorMessage && (
          <InfoBanner
            message={errorMessage as ReactNode}
            iconColor="#D72C0D"
            filled
          />
        )
      }
      radius={radius}
      isInvalid={errorMessage ? true : false}
      color={color}
      placeholder={placeholder}
      classNames={{
        base: `${baseClass}`,
        label: `${labelClass} `,
        mainWrapper: `${mainWrapperClass}`,
        inputWrapper: `shadow-none ${inputWrapperClass} ${
          errorMessage ? errorColor : ""
        }`,
        innerWrapper: `${innerWrapperClass}`,
        input: `border-none focus-visible:ring-0 px-1 ${inputClass} text-black `,
        clearButton: `${clearButtonClass}`,
        helperWrapper: `${helperWrapperClass}`,
        description: `${descriptionClass}`,
        errorMessage: `${errorMessageClass}`,
      }}
      maxLength={maxLength}
      data-cy={
        dataCyKey
          ? dataCyKey
          : typeof label === "string"
            ? replaceAll(`input ${label}`)
            : null
      }
      ref={ref}
      {...otherProps}
    />
  );
});
export default Input;
