import classNames from "classnames";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC } from "react";

import { ACTIVE_TAB_COLOR } from "../config/constants";
import { join } from "../utils";

type TabType =
  | "Store Details"
  | "Sync POS"
  | "Fees & Tips"
  | "Security & Permission"
  | "User management"
  | "Unit & Format Preferences"
  | "Payments"
  | "Google Review"
  | "App Features"
  | "Order Alerts";

const TABS = [
  "Store Details",
  "Sync POS",
  "Fees & Tips",
  "Security & Permission",
  "User management",
  "Unit & Format Preferences",
  "Google Review",
  "App Features",
  "Payments",
  "Order Alerts",
] as TabType[];

type props = {
  isOpen: boolean;
};

const SettingsSidebar: FC<props> = ({ isOpen }) => {
  const router = useRouter();
  const paths = router.pathname.split("/");
  const goToRoute = (route: string) => {
    void router.replace(`/dashboard/settings/${join(route)}`);
  };

  return (
    <div
      className={classNames(
        "",
        {
          "w-screen h-[87dvh] bg-black/30 absolute z-[48] mt-14 overflow-auto border-t border-r border-[#EDEEEF]":
            isOpen,
        },
        { "h-[92dvh] shadow-md": !isOpen },
      )}
    >
      <ul
        className={classNames(
          {
            "min-w-[85vw] z-[48] overflow-auto h-[87dvh]": isOpen,
            "hidden md:block h-[87dvh] overflow-y-auto ": !isOpen,
          },
          "bg-white md:rounded-lg py-2 absolute md:static ",
        )}
      >
        {TABS.map((tab: TabType) => (
          <li
            key={tab}
            onClick={() => goToRoute(tab)}
            role="presentation"
            className={classNames(
              "cursor-pointer text-sm text-black font-normal  sm:mb-2 ",
            )}
          >
            <div className="flex w-full items-center gap-1">
              {paths.includes(join(tab)) ? (
                <div className="h-10 rotate-180 rounded-l-md border-l-3 border-[rgb(46,114,210)]" />
              ) : (
                <div className="pl-1" />
              )}
              <div
                className={classNames(
                  "flex items-center space-x-2 py-2 sm:py-3 pl-3 w-full",
                  {
                    "bg-[#EDEEEF] font-semibold rounded-[0.25rem]":
                      paths.includes(join(tab)),
                  },
                )}
              >
                <div className={"size-5"}>
                  <Image
                    style={{
                      filter: paths.includes(join(tab)) ? ACTIVE_TAB_COLOR : "",
                    }}
                    width={23}
                    height={23}
                    src={`/svg/${join(tab)}.svg`}
                    alt="item"
                  />
                </div>
                <div>{tab}</div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SettingsSidebar;
