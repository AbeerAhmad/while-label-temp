import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { FC, PropsWithChildren, useCallback, useState } from "react";
import { GiHamburgerMenu } from "react-icons/gi";
import { IoLogOut } from "react-icons/io5";
import { MdClose } from "react-icons/md";

import PerDiemLogo from "@/components/PerDiemLogo";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import { unsubscribeToTopics } from "@/firebase";
import useModal from "@/hooks/v2/useModal";
import { join } from "@/utils";
import { logout } from "@/utils/auth";

type TabType = "Stores" | "Users" | "Gift Cards" | "Setting";
const TABS = ["Stores", "Users", "Gift Cards", "Setting"] as TabType[];
const AdminLayout: FC<PropsWithChildren<unknown>> = ({ children }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const paths = router.pathname.split("/");
  const [isOpen, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);

  const logoutController = useModal();

  const signOut = async () => {
    setLoading(true);
    await unsubscribeToTopics();
    await logout();
    queryClient.clear();
    void router.replace("/admin/signin");
  };

  const goToRoute = (route: string) => {
    void router.replace(`/admin/${join(route)}`);
  };

  const toggleOpen = useCallback(() => {
    setOpen(!isOpen);
  }, [isOpen]);

  return (
    <div className="min-h-screen bg-pd-gray-50">
      {!isOpen ? (
        <div
          className="mt-2 cursor-pointer px-3 sm:hidden"
          onClick={toggleOpen}
          role="presentation"
        >
          <GiHamburgerMenu size={20} />
        </div>
      ) : null}
      <div
        className={classNames("flex w-full h-full z-40", {
          "overflow-hidden": isOpen,
        })}
      >
        <div
          className={classNames(
            "fixed py-6 h-full bg-pd-blue-500 w-80 mr-10 z-50 hidden",
            {
              "hidden sm:block": !isOpen,
              "block fixed": isOpen,
            },
          )}
        >
          <div className="h-1/5">
            <PerDiemLogo
              white
              height="36.96px"
              width="58.96px"
              className="mb-24 ml-6"
            />
          </div>

          {isOpen ? (
            <div
              className="absolute right-0 mb-2 cursor-pointer px-3 sm:hidden"
              onClick={toggleOpen}
              role="presentation"
            >
              <MdClose size={25} />
            </div>
          ) : null}

          <div className="flex h-4/5 w-full flex-col justify-between">
            <ul
              className={classNames("relative", {
                "mt-10": isOpen,
              })}
            >
              {TABS.map((tab: TabType) => (
                <li
                  key={tab}
                  onClick={() => goToRoute(tab)}
                  role="presentation"
                  className={classNames(
                    "cursor-pointer relative px-6 py-3 rounded-xl mb-9 flex space-x-2 items-center text-white",
                  )}
                >
                  {paths.includes(join(tab)) && (
                    <div className=" absolute -left-px h-full w-2 rounded-lg border-r-4" />
                  )}
                  <Image
                    src={`/svg/${tab.split(" ").join("").toLowerCase()}.svg`}
                    alt="icon"
                    width={21.24}
                    height={24.98}
                    color="#fff"
                  />
                  <span
                    className={`${
                      paths.includes(join(tab)) ? "font-semibold" : ""
                    }`}
                  >
                    {tab}
                  </span>
                </li>
              ))}
            </ul>
            <ul>
              <li
                key={"Logout"}
                onClick={logoutController.openModal}
                role="presentation"
                className={`flex cursor-pointer items-center space-x-2 rounded-xl px-6 text-white`}
              >
                <IoLogOut size={24.98} className="rotate-180 text-white" />
                <span className="font-semibold">Logout</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="grid w-full grid-cols-12">
          <div className={classNames("h-screen col-span-3")}></div>
          <div className="relative right-0 col-span-9 mr-0 px-3 py-2 sm:mr-10 sm:px-0 sm:py-6">
            {children}
          </div>
        </div>

        <ConfirmationModal
          isOpen={logoutController.isOpen}
          onOpenChange={logoutController.onOpenChange}
          onClose={logoutController.closeModal}
          successButtonLoader={loading}
          isDisabled={loading}
          handleSubmit={signOut}
          title="Logout?"
        >
          <p className="py-2">Are you sure you want to logout?</p>
        </ConfirmationModal>
      </div>
      <style>
        {`
          .height {
            min-height: calc(100vh - 72px);
          }

          .w-80 {
            min-width: 250px;
          }
        `}
      </style>
    </div>
  );
};

export default AdminLayout;
