import classNames from "classnames";
import React, { FC, PropsWithChildren, useCallback, useState } from "react";
import { MdClose } from "react-icons/md";

import HamburgerMenu from "../../public/svg/mobile-hamburger.svg";
import SettingsSidebar from "../SettingsSidebar";
import DashboardLayout from "./DashboardLayout";

const SettingsLayout: FC<PropsWithChildren<unknown>> = ({ children }) => {
  const [isOpen, setOpen] = useState(false);
  const toggleOpen = useCallback(() => {
    setOpen(!isOpen);
  }, [isOpen]);

  return (
    <DashboardLayout>
      <div className={`w-full ${isOpen ? "h-[92dvh] overflow-hidden" : ""}`}>
        {isOpen && (
          <MdClose
            className="absolute right-3 top-32 z-[49] cursor-pointer"
            color="white"
            size={30}
            onClick={toggleOpen}
          />
        )}
        <div className={classNames("relative flex rounded-xl w-full")}>
          <div
            className={classNames({
              "relative md:static": isOpen,
            })}
          >
            <div onClick={toggleOpen} role="presentation" className="md:hidden">
              <HamburgerMenu className="absolute ml-5 mt-[1.15rem]" size={20} />
            </div>
            <div className=" md:fixed md:w-72">
              <SettingsSidebar isOpen={isOpen} />
            </div>
          </div>
          <div className={`w-full md:pl-72`}>{children}</div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SettingsLayout;
