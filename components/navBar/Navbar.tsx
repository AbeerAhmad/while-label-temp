import { Avatar, Button, Divider, DropdownItem, Kbd } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import { useKBar } from "kbar";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { BiSearch } from "react-icons/bi";
import { GiHamburgerMenu } from "react-icons/gi";

import { USER_ACCESS_LEVEL, USER_TYPES } from "@/config/constants";
import sessionConfig from "@/config/session";
import { unsubscribeToTopics } from "@/firebase";
import useModal from "@/hooks/v2/useModal";
import { User } from "@/types";
import { getFromLocalStorage } from "@/utils";
import { logout } from "@/utils/auth";

import Logo from "../Logo";
import SwitchStore from "../SwitchStore";
import Chip from "../v2/Chip";
import ConfirmationModal from "../v2/ConfirmationModal";
import Dropdown from "../v2/Dropdown";
import NavNotifications from "./NavNotifications";

type NavbarProps = {
  toggleOpen?: () => void;
  className?: string;
};

const Navbar: React.FC<NavbarProps> = ({ toggleOpen, className = "" }) => {
  const queryClient = useQueryClient();

  const { query } = useKBar();
  const userObj = getFromLocalStorage<User>(sessionConfig.user);

  const router = useRouter();

  const [user, setUser] = useState<User>();
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.type === USER_TYPES.ADMIN;
  const isEmployee = user?.access_level === USER_ACCESS_LEVEL.EMPLOYEE;

  const logoutController = useModal();
  const switchStoreController = useModal();

  useEffect(() => {
    if (userObj) {
      setUser(userObj);
    }
  }, []);

  const signOut = async () => {
    setLoading(true);
    await unsubscribeToTopics();
    await logout();
    queryClient.clear();
    void router.replace("/signin");
  };

  return (
    <div
      className={`fixed z-[51] flex h-[4.5rem] w-full items-center justify-between gap-4 border-b  border-gray-300 bg-white px-1 md:gap-2 md:px-4 ${className}`}
    >
      <div className="hidden md:block">
        <Logo blue className="h-11 w-16 object-contain " />
      </div>
      <div
        className="cursor-pointer px-4 md:hidden"
        onClick={toggleOpen}
        role="presentation"
      >
        <GiHamburgerMenu size={24} color="#5C5F62" />
      </div>

      <Button
        onClick={query.toggle}
        className="w-[29rem] justify-between bg-[#F1F2F3] text-black"
        endContent={<Kbd keys={["command"]}>K</Kbd>}
      >
        <div className="flex items-center gap-3">
          <BiSearch color="#5C5F62" size={18} />
          <h3 className="text-sm">Search dashboard</h3>
        </div>
      </Button>

      <div className="relative flex cursor-pointer items-center gap-4 md:gap-6">
        <div>
          {isEmployee && (
            <Chip
              size="sm"
              color="default"
              variant="dot"
              className={`hidden bg-[#E4E5E7] text-sm md:block`}
            >
              View only mode
            </Chip>
          )}
        </div>

        <NavNotifications />

        <div className="flex items-center gap-2 px-1 md:px-0">
          <Dropdown
            triggerDataCy="navbar_dropdown_trigger"
            menuTriggerClass=""
            useMenuIcon={false}
            customTrigger={
              <div className="flex items-center gap-2 px-1 md:px-0">
                <Avatar
                  size="md"
                  name={`${String(user?.first_name?.[0] || "U")} ${String(
                    user?.last_name?.[0] || "",
                  )}`}
                  as="button"
                  classNames={{
                    name: "text-center font-medium text-black ",
                  }}
                  className="bg-[#FFC96B] transition-transform "
                />
                <h1 className="hidden md:block">{`${String(
                  user?.first_name || "User",
                )} ${String(user?.last_name || "")}  `}</h1>
              </div>
            }
          >
            <DropdownItem>
              <div>
                <p className="text-sm font-medium">{user?.email}</p>
                <p className="py-2 text-sm text-pd-gray-500">
                  {user?.type || ""}
                </p>
                {isEmployee && (
                  <Chip
                    size="sm"
                    color="default"
                    variant="dot"
                    className={`rounded-lg bg-[#E4E5E7] text-xs md:hidden`}
                  >
                    View only mode
                  </Chip>
                )}
                <div className="pt-2">
                  <Divider />
                </div>
              </div>
            </DropdownItem>
            {isAdmin ? (
              <DropdownItem onPress={() => switchStoreController.openModal()}>
                <h1>Switch account</h1>
              </DropdownItem>
            ) : (
              <DropdownItem className="hidden"></DropdownItem>
            )}
            <DropdownItem
              onPress={() => {
                logoutController.openModal();
              }}
            >
              <h1 className="font-medium text-[#D72C0D]">Logout</h1>
            </DropdownItem>
          </Dropdown>
        </div>
      </div>
      <ConfirmationModal
        isOpen={logoutController.isOpen}
        onOpenChange={logoutController.onOpenChange}
        onClose={logoutController.closeModal}
        title="Logout?"
        successButtonLoader={loading}
        handleSubmit={signOut}
      >
        <h3 className="py-2">
          Are you sure you want to logout of your account?
        </h3>
      </ConfirmationModal>
      {isAdmin && (
        <SwitchStore storeSelectorController={switchStoreController} />
      )}
    </div>
  );
};

export default Navbar;
