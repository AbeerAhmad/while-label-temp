import getConfig from "next/config";
import { useRouter } from "next/router";
import type { ComponentProps, FunctionComponent } from "react";
import React, { useEffect, useState } from "react";

import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

const { LOGO_URL_WHITE, LOGO_URL_BLUE, LOGO_URL_BLACK } =
  getConfig().publicRuntimeConfig;

interface LogoProps extends ComponentProps<"img"> {
  white?: boolean;
  blue?: boolean;
  usePerDiemLogo?: boolean;
}

const Logo: FunctionComponent<LogoProps> = ({
  white = false,
  blue = false,
  usePerDiemLogo = false,
  ...props
}: LogoProps) => {
  const { data, isPending } = useGetActiveStore();
  const defaultLogo = white
    ? LOGO_URL_WHITE
    : blue
      ? LOGO_URL_BLUE
      : LOGO_URL_BLACK;
  const [logo, setLogo] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      !usePerDiemLogo &&
      data?.logo_url &&
      !router.pathname.startsWith("/admin")
    ) {
      setLogo(data.logo_url);
    } else {
      setLogo(String(defaultLogo));
    }
  }, [isPending]);

  if (!logo || isPending) {
    return null;
  }

  return (
    <div>
      <img {...props} src={String(logo)} alt="Per Diem Logo" />
    </div>
  );
};

export default Logo;
