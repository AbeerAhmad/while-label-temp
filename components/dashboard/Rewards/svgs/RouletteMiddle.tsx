import * as React from "react";

const RouletteMiddle = ({ ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 1008.1 1008.1"
    {...props}
  >
    <defs>
      <linearGradient
        id="a"
        x1={761.18}
        x2={298.57}
        y1={236.88}
        y2={699.5}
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
        x1={285.82}
        x2={767.81}
        y1={244.62}
        y2={726.61}
      />
    </defs>
    <g
      data-name="Layer 1"
      style={{
        isolation: "isolate",
      }}
    >
      <path
        d="M853.49 478.43c0 184.38-149.48 333.85-333.85 333.85S185.78 662.81 185.78 478.43s149.47-333.85 333.86-333.85 333.85 149.47 333.85 333.85Z"
        style={{
          strokeWidth: 0,
          fill: "url(#a)",
        }}
      />
      <path
        d="M839.13 478.43c0 176.45-143.05 319.49-319.49 319.49s-319.5-143.04-319.5-319.49 143.04-319.49 319.5-319.49 319.49 143.04 319.49 319.49Z"
        style={{
          fill: "url(#b)",
          strokeWidth: 0,
        }}
      />
      <g
        style={{
          mixBlendMode: "multiply",
        }}
      >
        <path
          d="M688.78 478.43c0 93.41-75.73 169.14-169.14 169.14s-169.15-75.73-169.15-169.14 75.73-169.14 169.15-169.14 169.14 75.73 169.14 169.14Z"
          style={{
            fill: "#a1782b",
            strokeWidth: 0,
          }}
        />
      </g>
    </g>
  </svg>
);
export default RouletteMiddle;
