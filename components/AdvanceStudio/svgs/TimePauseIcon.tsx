import * as React from "react";
import { SVGProps } from "react";
const TimePauseIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={21}
    fill="none"
    {...props}
  >
    <path
      stroke="#1B1F2A"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.25}
      d="M10 18.833a7.294 7.294 0 0 1-7.292-7.291A7.294 7.294 0 0 1 10 4.25a7.294 7.294 0 0 1 7.292 7.292M10 7.164v4.167"
    />
    <path
      stroke="#292D32"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit={10}
      strokeWidth={1.25}
      d="M7.5 2.164h5"
    />
    <path
      stroke="#292D32"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.25}
      d="M15.833 14.664v3.333M13.333 14.664v3.333"
    />
  </svg>
);
export default TimePauseIcon;
