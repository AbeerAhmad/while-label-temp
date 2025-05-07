import type { FunctionComponent } from "react";
import React, { PropsWithChildren } from "react";

import Navbar from "../navigation/OnboardingNavbar";

const Layout: FunctionComponent<
  PropsWithChildren & { isLoggedIn?: boolean }
> = ({ isLoggedIn = false, children }) => {
  return (
    <div>
      <Navbar isLoggedIn={isLoggedIn} />
      <div className="md:mx-auto md:max-w-3xl">{children}</div>
    </div>
  );
};

export default Layout;
