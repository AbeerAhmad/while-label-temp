import type { FunctionComponent } from "react";
import React, { PropsWithChildren } from "react";

import Logo from "../../Logo";

const AdminAuthLayout: FunctionComponent<PropsWithChildren> = ({
  children,
}) => {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="w-1/2">
        <div className="px-0 sm:px-8">
          <Logo blue height="47.04px" width="75.04px" className="" />
        </div>
        {children}
      </div>
    </div>
  );
};

export default AdminAuthLayout;
