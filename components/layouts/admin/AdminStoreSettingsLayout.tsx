import classNames from "classnames";
import { useRouter } from "next/router";
import React, { FC, PropsWithChildren, useCallback, useState } from "react";
import { GiHamburgerMenu } from "react-icons/gi";
import { MdClose, MdKeyboardBackspace } from "react-icons/md";

import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";

import Title from "../../PageHeader";
import AdminLayout from "./AdminLayout";

const join = (str: string) => {
  return str.split(" ").join("-").toLowerCase();
};

type TabType =
  | "Store details"
  | "Customization"
  | "Features"
  | "Locations"
  | "Service Fee"
  | "Tips"
  | "SMS"
  | "Download Links"
  | "Banner announcement"
  | "Subscription"
  | "Firebase"
  | "Business hours"
  | "App setting";

const TABS: TabType[] = [
  "Store details",
  "Customization",
  "Features",
  "Locations",
  "Service Fee",
  "Tips",
  "SMS",
  "Download Links",
  "Banner announcement",
  "Subscription",
  "Firebase",
  "Business hours",
  "App setting",
];

const AdminStoreSettingsLayout: FC<PropsWithChildren> = ({ children }) => {
  const router = useRouter();
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const paths = router.pathname.split("/");
  const [isOpen, setOpen] = useState(false);

  const toggleOpen = useCallback(() => {
    setOpen(!isOpen);
  }, [isOpen]);

  const goToRoute = (route: string) => {
    void router.replace(
      `/admin/stores/${String(router.query.store_id)}/${join(route)}`,
    );
  };

  return (
    <AdminLayout>
      <div className="w-full">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MdKeyboardBackspace
              className="rounded-full border p-1 hover:cursor-pointer"
              size={30}
              onClick={() => router.push("/admin/stores")}
            />
            <Title content="Store details" />
          </div>
          <div className="flex gap-2">
            <img src={store?.logo_url} width={38} height={38} alt="Logo" />
            <span className="text-[27px] font-bold">{store?.name}</span>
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
                  <img
                    className="size-6"
                    src={`/svg/${join(tab)}.svg`}
                    alt="item"
                  />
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

export default AdminStoreSettingsLayout;
