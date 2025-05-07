import { Button, cn } from "@nextui-org/react";
import Script from "next/script";
import React, { Fragment, useState } from "react";

type Props = {
  buttonLabel?: string;
  onClick: () => void;
  loading?: boolean;
  className?: string;
};
const GoogleLoginButton = ({
  buttonLabel = "Sign up with Google",
  onClick,
  loading = false,
  className = "",
}: Props) => {
  const [isGoogleLoaded, setGoogleLoaded] = useState(false);
  return (
    <Fragment>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setGoogleLoaded(true)}
        id="google-oauth-script"
      />
      <Button
        onClick={onClick}
        isLoading={loading}
        isDisabled={loading || !isGoogleLoaded}
        className={cn(
          `h-[44px] w-full items-center gap-2 rounded bg-black py-1 text-white ${className}`,
        )}
      >
        <img src="/svg/google-icon.svg" alt="google-icon" />
        <span>{buttonLabel}</span>
      </Button>
    </Fragment>
  );
};

export default GoogleLoginButton;
