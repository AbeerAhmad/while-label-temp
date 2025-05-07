import { Image, ImageProps } from "@nextui-org/react";
import getConfig from "next/config";
import NextImage from "next/image";
import { useRouter } from "next/router";
import type { FunctionComponent } from "react";
import React, { useEffect, useState } from "react";

import sessionConfig from "../../config/session";
import { Store } from "../../types";
import { getFromLocalStorage } from "../../utils";

const { LOGO_URL_WHITE, LOGO_URL_BLUE, LOGO_URL_BLACK } =
  getConfig().publicRuntimeConfig;

interface LogoProps extends ImageProps {
  white?: boolean;
  blue?: boolean;
  width?: number;
  height?: number;
  alt?: string;
  className?: string;
  imageClassName?: string;
}

const Logo: FunctionComponent<LogoProps> = ({
  white = false,
  blue = false,
  width = 25,
  height = 25,
  alt = "Per Diem Logo",
  className = "",
  imageClassName,
  ...props
}: LogoProps) => {
  const store = getFromLocalStorage<Store>(sessionConfig.store);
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
      store?.logo_url &&
      !router.pathname.startsWith("/admin")
    ) {
      setLogo(store.logo_url);
    } else {
      setLogo(String(defaultLogo));
    }
  }, []);

  if (!logo) {
    return null;
  }

  return (
    <div className={`${className}`}>
      <Image
        src={String(logo)}
        as={NextImage}
        width={width}
        height={height}
        alt={alt}
        className={imageClassName}
        {...props}
      />
    </div>
  );
};

export default Logo;
