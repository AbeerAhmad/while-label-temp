import getConfig from "next/config";
import type { ComponentProps, FunctionComponent } from "react";
import React, { useState } from "react";

const { LOGO_URL_WHITE, LOGO_URL_BLUE, LOGO_URL_BLACK } =
  getConfig().publicRuntimeConfig;

interface LogoProps extends ComponentProps<"img"> {
  white?: boolean;
  blue?: boolean;
}

const PerDiemLogo: FunctionComponent<LogoProps> = ({
  white = false,
  blue = false,
  ...props
}: LogoProps) => {
  const defaultLogo: string = white
    ? LOGO_URL_WHITE
    : blue
      ? LOGO_URL_BLUE
      : LOGO_URL_BLACK;

  const [logo] = useState<string | null>(defaultLogo);

  if (!logo) {
    return null;
  }

  return (
    <div>
      <img {...props} src={String(logo)} alt="Per Diem Logo" />
    </div>
  );
};

export default PerDiemLogo;
