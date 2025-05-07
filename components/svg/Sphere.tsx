import React, { FC } from "react";

export const Sphere: FC<{ color: string; className: string }> = ({
  color,
  className,
}) => (
  <div className={className} style={{ aspectRatio: 1 }}>
    <svg
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      fill="none"
    >
      <circle r="45" cx="50" cy="50" fill={color} />
    </svg>
  </div>
);
