import * as React from "react";
import { SVGProps } from "react";
const ReceiptIcon = (props: SVGProps<SVGSVGElement>) => (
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
      strokeMiterlimit={10}
      strokeWidth={1.25}
      d="M18.333 4.997v2.017c0 1.317-.833 2.15-2.15 2.15h-2.85V3.34c0-.925.759-1.675 1.684-1.675a3.35 3.35 0 0 1 2.341.975c.6.608.975 1.442.975 2.358Z"
    />
    <path
      stroke="#1B1F2A"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit={10}
      strokeWidth={1.25}
      d="M1.667 5.83v11.667A.83.83 0 0 0 3 18.164l1.425-1.067a.84.84 0 0 1 1.1.084l1.383 1.391a.84.84 0 0 0 1.184 0l1.4-1.4a.826.826 0 0 1 1.083-.075L12 18.164a.835.835 0 0 0 1.333-.667V3.331c0-.917.75-1.667 1.667-1.667H5c-2.5 0-3.333 1.492-3.333 3.333v.834Z"
    />
    <path
      stroke="#292D32"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.25}
      d="M5.208 8.336h4.584"
    />
  </svg>
);
export default ReceiptIcon;
