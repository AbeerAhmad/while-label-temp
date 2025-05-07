import * as React from "react";
import { SVGProps } from "react";
const ClockIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={20}
    fill="none"
    {...props}
  >
    <path
      stroke="#1B1F2A"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.25}
      d="M18.333 9.997c0 4.6-3.733 8.334-8.333 8.334a8.336 8.336 0 0 1-8.333-8.334c0-4.6 3.733-8.333 8.333-8.333s8.333 3.733 8.333 8.333Z"
    />
    <path
      stroke="#1B1F2A"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.25}
      d="m13.092 12.65-2.584-1.542c-.45-.267-.816-.909-.816-1.434V6.258"
    />
  </svg>
);
export default ClockIcon;
