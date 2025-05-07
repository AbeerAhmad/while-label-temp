import getConfig from "next/config";
import { useRouter } from "next/router";
import React, { FC, useState } from "react";

import { PublicRuntimeConfig } from "../../types";
import { logout } from "../../utils/auth";
import Logo from "../Logo";
import Button from "../v2/Button";

const { PERDIEM_SITE_URL } = getConfig()
  .publicRuntimeConfig as PublicRuntimeConfig;

const Navbar: FC = () => {
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);

  const signOut = async () => {
    setLoading(true);
    await logout();
    void router.replace("/signin");
  };
  return (
    <div className="z-50 flex justify-between bg-white p-4 sm:px-12 md:sticky md:top-0">
      <a href={PERDIEM_SITE_URL}>
        <Logo blue className="h-8" />
      </a>
      <Button disabled={isLoading} isLoading={isLoading} onClick={signOut}>
        Sign out
      </Button>
    </div>
  );
};

export default Navbar;
