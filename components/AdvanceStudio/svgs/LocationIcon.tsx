import * as React from "react";
import { SVGProps } from "react";
const LocationIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={20}
    height={20}
    fill="none"
    {...props}
  >
    <path
      stroke="#1B1F2A"
      strokeWidth={1.25}
      d="M10 11.192a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z"
    />
    <path
      stroke="#1B1F2A"
      strokeWidth={1.25}
      d="M3.017 7.072C4.658-.144 15.35-.136 16.983 7.081c.959 4.233-1.675 7.816-3.983 10.033a4.328 4.328 0 0 1-6.008 0c-2.3-2.217-4.934-5.808-3.975-10.042Z"
    />
  </svg>
);
export default LocationIcon;
