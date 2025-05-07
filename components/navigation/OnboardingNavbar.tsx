import getConfig from "next/config";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { FC, useState } from "react";

import { PublicRuntimeConfig } from "../../types";
import { logout } from "../../utils/auth";
import Logo from "../Logo";
import Button from "../v2/Button";

const { PERDIEM_SITE_URL, SUPPORT_MAIL } = getConfig()
  .publicRuntimeConfig as PublicRuntimeConfig;

const Navbar: FC<{ isLoggedIn?: boolean }> = ({ isLoggedIn = false }) => {
  const router = useRouter();
  const [isLoading, setLoading] = useState(false);

  const signOut = async () => {
    setLoading(true);
    await logout();
    void router.replace("/signin");
    setLoading(false);
  };

  return (
    <div className="z-50 flex justify-between bg-white p-4 shadow sm:px-12 md:sticky md:top-0">
      <a href={PERDIEM_SITE_URL}>
        <Logo blue className="h-8" />
      </a>

      <div className="flex flex-row items-center gap-3">
        {isLoggedIn ? (
          <Button disabled={isLoading} isLoading={isLoading} onClick={signOut}>
            Sign out
          </Button>
        ) : !router.pathname.includes("signin") ? (
          <Link href="/signin">Login</Link>
        ) : null}

        <Button>
          <a href={`mailto:${SUPPORT_MAIL}`} className="text-white">
            Contact Sales
          </a>
        </Button>
      </div>
    </div>
  );
};

export default Navbar;
