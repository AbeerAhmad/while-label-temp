import * as React from "react";
import { SVGProps } from "react";
const PinIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={21}
    height={20}
    fill="none"
    {...props}
  >
    <path
      fill={props?.color}
      fillOpacity={1}
      d="M17.375 13.125h-.726L14.995 3.75h.505a.625.625 0 1 0 0-1.25h-10a.625.625 0 0 0 0 1.25h.505L4.35 13.125h-.726a.625.625 0 1 0 0 1.25h6.25v4.375a.625.625 0 1 0 1.25 0v-4.375h6.25a.624.624 0 1 0 0-1.25ZM7.275 3.75h6.45l1.655 9.375H5.62L7.274 3.75Z"
    />
  </svg>
);
export default PinIcon;
