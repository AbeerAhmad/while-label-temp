import * as React from "react";

const RoulettePointer = ({ ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    data-name="Layer 2"
    viewBox="0 0 117.44 158.22"
    {...props}
  >
    <defs>
      <linearGradient
        id="a"
        x1={58.72}
        x2={58.72}
        y1={146.92}
        y2={7.37}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset={0} stopColor="#fffb90" />
        <stop offset={0.14} stopColor="#fbe978" />
        <stop offset={0.24} stopColor="#f8dc65" />
        <stop offset={0.27} stopColor="#e6c758" />
        <stop offset={0.34} stopColor="#c49f40" />
        <stop offset={0.4} stopColor="#ac832f" />
        <stop offset={0.45} stopColor="#9e7225" />
        <stop offset={0.49} stopColor="#996c22" />
        <stop offset={0.52} stopColor="#9d7125" />
        <stop offset={0.56} stopColor="#a98030" />
        <stop offset={0.6} stopColor="#bd9a42" />
        <stop offset={0.64} stopColor="#d9be5a" />
        <stop offset={0.69} stopColor="#fbe878" />
        <stop offset={0.77} stopColor="#ffa" />
        <stop offset={0.83} stopColor="#fbe878" />
        <stop offset={1} stopColor="#a4631b" />
      </linearGradient>
      <linearGradient
        xlinkHref="#a"
        id="b"
        x1={0}
        x2={117.44}
        y1={79.11}
        y2={79.11}
      />
    </defs>
    <g data-name="Layer 1">
      <path
        d="M110.07 58.72c0 28.36-51.35 88.2-51.35 88.2S7.37 87.09 7.37 58.72 30.36 7.37 58.72 7.37s51.35 22.99 51.35 51.35Z"
        style={{
          strokeWidth: 0,
          fill: "url(#a)",
        }}
      />
      <path
        d="M58.72 7.37c28.36 0 51.35 22.99 51.35 51.35s-51.35 88.2-51.35 88.2S7.36 87.09 7.36 58.72s23-51.35 51.36-51.35m0-7.37C26.34 0 0 26.34 0 58.72c0 30.22 47.69 86.66 53.13 92.99l5.59 6.51 5.59-6.51c5.44-6.34 53.13-62.78 53.13-92.99C117.44 26.34 91.1 0 58.72 0Z"
        style={{
          fill: "url(#b)",
          strokeWidth: 0,
        }}
      />
    </g>
  </svg>
);
export default RoulettePointer;
