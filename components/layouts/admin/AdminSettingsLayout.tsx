import classNames from "classnames";
import { useRouter } from "next/router";
import React, { FC, PropsWithChildren, useCallback, useState } from "react";
import { GiHamburgerMenu } from "react-icons/gi";
import { MdClose } from "react-icons/md";

import Title from "../../PageHeader";
import AdminLayout from "./AdminLayout";

const join = (str: string) => {
  return str.split(" ").join("-").toLowerCase();
};

type TabType = "Security";
const TABS = ["Security"] as TabType[];

const AdminSettingsLayout: FC<PropsWithChildren<unknown>> = ({ children }) => {
  const router = useRouter();
  const paths = router.pathname.split("/");
  const [isOpen, setOpen] = useState(false);

  const toggleOpen = useCallback(() => {
    setOpen(!isOpen);
  }, [isOpen]);

  const goToRoute = (route: string) => {
    void router.replace(`/admin/settings/${join(route)}`);
  };
  return (
    <AdminLayout>
      <div className="w-full">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Title content="Settings" />
          </div>
        </div>

        <div
          className={classNames("flex rounded-xl bg-white w-full", {
            "overflow-hidden": isOpen,
          })}
        >
          <div className="sidebar border-r p-2 pr-4 sm:p-4 sm:pr-10">
            <div
              onClick={toggleOpen}
              role="presentation"
              className="mb-2 mt-3 sm:hidden"
            >
              {isOpen ? <MdClose size={25} /> : <GiHamburgerMenu size={20} />}
            </div>
            <ul
              className={classNames({
                block: isOpen,
                "hidden sm:block": !isOpen,
              })}
            >
              {TABS.map((tab: TabType) => (
                <li
                  key={tab}
                  onClick={() => goToRoute(tab)}
                  role="presentation"
                  className={classNames(
                    "cursor-pointer px-4 py-3 text-sm rounded-xl text-black font-semibold mb-4 flex space-x-4 items-center",
                    {
                      "bg-pd-gray-50": paths.includes(join(tab)),
                    },
                  )}
                >
                  <img src={`/svg/${join(tab)}.svg`} alt="item" />
                  <div>{tab}</div>
                </li>
              ))}
            </ul>
          </div>
          <div className="w-full px-8 py-4">{children}</div>
        </div>
        <style>
          {`
          @media(min-width:500px) {

            .sidebar {
                min-width: 300px;
                width: 30%;
            }
          }
            `}
        </style>
      </div>
    </AdminLayout>
  );
};

export default AdminSettingsLayout;
