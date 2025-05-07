import {
  cn,
  Spinner as NextSpinner,
  SpinnerProps as NextSpinnerProps,
} from "@nextui-org/react";
import React, { FC } from "react";

type SpinnerProps = NextSpinnerProps & {
  baseClass?: string; // The base slot of the spinner, it wraps the circles and the label.
  wrapperClass?: string; // The wrapper of the circles.
  labelClass?: string; // The content to display as the label.
  overlayClass?: string; // The background overlay of the spinner.
  overlayEffect?: boolean;
  loading: boolean;
};

const Spinner: FC<SpinnerProps> = ({
  baseClass = "",
  wrapperClass = "",
  labelClass = "",
  overlayClass = "bg-[#F0F0F0]/70",
  overlayEffect = false,
  loading = false,
  color = "primary",
  ...otherProps
}) => {
  const overlayStyling =
    "fixed left-0 top-0 z-50 flex h-full w-full flex-col items-center justify-center";

  const overlayClasses = cn({
    [overlayStyling]: overlayEffect,
    [overlayClass]: overlayEffect,
  });

  return (
    <div>
      {loading && (
        <div className={overlayClasses}>
          <NextSpinner
            classNames={{
              base: `${baseClass}`,
              wrapper: `${wrapperClass}`,
              label: `${labelClass}`,
            }}
            color={color}
            {...otherProps}
          />
        </div>
      )}
    </div>
  );
};

export default Spinner;
