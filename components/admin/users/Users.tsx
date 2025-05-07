import { DropdownItem } from "@nextui-org/react";
import { useRouter } from "next/router";
import React, { FC, useEffect, useState } from "react";
import { MdKeyboardBackspace } from "react-icons/md";

import Chip from "@/components/v2/Chip";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import SearchBar from "@/components/v2/SearchBar";
import Select from "@/components/v2/Select";
import { DEBOUNCE_TIME, LIMIT } from "@/config/constants";
import sessionConfig from "@/config/session";
import {
  useDeleteUser,
  useUpdateUser,
} from "@/hooks/mutations/admin/user/useUserMutation";
import useDebounce from "@/hooks/useDebounce";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import serverApi from "@/lib/apiInstances/serverApi";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import Title from "../../PageHeader";
import Table from "../../Table";
import Dropdown from "../../v2/Dropdown";
import AssignUserToStoreModal from "./AssignUserToStore";
import UpdateUserAccessLevelModal from "./UpdateUserAccessLevel";
import UserTypeUpdateModal from "./UpdateUserType";
import UserPasswordUpdateModal from "./UserPasswordUpdate";

interface DataType extends Omit<User, "notifications_preference"> {
  name?: string;
  action?: () => void;
}

type TableHeading = { name: keyof DataType; displayName: string };

const UsersData: FC = () => {
  const router = useRouter();
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const users = getFromLocalStorage<User[]>(sessionConfig.users);
  const updatePasswordModalController = useModal();
  const updateTypeModalController = useModal();
  const updateAccessLevelModalController = useModal();
  const assignToStoreModalController = useModal();
  const disableUserModalController = useModal();
  const deleteUserModalController = useModal();
  const toast = useToast();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const userTypeFilters: { [key: string]: string } = {
    "All types": "all",
    Merchants: "merchant",
    Internal: "internal",
  };
  const [selectedUserTypeFilter, setUserTypeFilter] = useState("All types");

  const [userNameFilter, setUserNameFilter] = useState("");
  const debouncedUserSearch = useDebounce(userNameFilter, DEBOUNCE_TIME);

  const tableHead: TableHeading[] = [
    { name: "name", displayName: "Name" },
    { name: "email", displayName: "Email" },
    { name: "phone", displayName: "Phone number" },
    { name: "type", displayName: "Type" },
    { name: "storeInfo", displayName: "Store name" },
    { name: "active", displayName: "Status" },
    { name: "permissions", displayName: "Permissions" },
    { name: "created_at", displayName: "Date of registration" },
    { name: "action", displayName: "" },
  ];

  const getUsers = async (offset_value?: number) => {
    try {
      setLoading(true);
      const params: { [key: string]: any } = {
        limit: LIMIT,
        offset: offset_value ?? 0,
      };

      if (userNameFilter) {
        params.q = userNameFilter;
      }

      if (
        selectedUserTypeFilter &&
        userTypeFilters[selectedUserTypeFilter].toLowerCase() !==
          userTypeFilters["All types"]
      ) {
        params.type = userTypeFilters[selectedUserTypeFilter];
      }

      const {
        data: { users, total_users },
      }: { data: { users: User[]; total_users: number } } = await serverApi.get(
        `/users`,
        { params },
      );

      if (users) {
        setTotal(total_users);
        localStorage.setItem(sessionConfig.users, JSON.stringify(users));
      }
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const disableUserHandler = () => {
    if (!selectedUser) {
      return;
    }
    updateUser.mutate(
      {
        payload: { active: !selectedUser.active },
        userId: String(selectedUser?.user_id),
      },
      {
        onSuccess: (data) => {
          const temp = [...users!];
          const userIndex = temp.findIndex(
            (u) => u.user_id === data?.user.user_id,
          );
          if (userIndex > -1) {
            temp[userIndex] = { ...temp[userIndex], ...data?.user };
            localStorage.setItem(sessionConfig.users, JSON.stringify(temp));
          }
          disableUserModalController.closeModal();
        },
      },
    );
  };

  useEffect(() => {
    void getUsers();
  }, [debouncedUserSearch, selectedUserTypeFilter]);

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MdKeyboardBackspace
            className="rounded-full border p-1 hover:cursor-pointer"
            size={30}
            onClick={() => router.push("/admin/stores")}
          />
          <Title content="Users" />
        </div>
      </div>
      <div className="mb-4 grid grid-cols-10 gap-3">
        <div className="col-span-2">
          <Select
            disallowEmptySelection
            data={Object.keys(userTypeFilters).map((key) => ({
              key: key,
              value: key,
              label: key,
            }))}
            placeholder="Select a user type"
            selectedKeys={[selectedUserTypeFilter]}
            onChange={(e) => setUserTypeFilter(e.target.value)}
          />
        </div>
        <div className="relative col-span-8">
          <SearchBar
            value={userNameFilter}
            handler={setUserNameFilter}
            placeholder="Search users by name or email"
          />
        </div>
      </div>
      <Table<DataType, DataType>
        fields={tableHead}
        tableData={users ?? []}
        isLoading={loading}
        total={total}
        limit={LIMIT}
        keyId="user_id"
        paginationAction={getUsers}
        showOrdering
        builder={(field, data) => {
          switch (field.name) {
            case "name":
              return (
                <p className="pl-3 font-semibold">
                  {`${data?.first_name ?? ""} ${data?.last_name ?? ""}`}
                </p>
              );
            case "email":
              return <p className="text-pd-blue-500">{data.email}</p>;
            case "type":
              return (
                <div className="capitalize">
                  <span>{data.type}</span>
                </div>
              );
            case "storeInfo":
              return (
                <div className="flex flex-col capitalize">
                  {data?.storeInfo?.length === 0
                    ? "No store assigned"
                    : data?.storeInfo?.map((store) => (
                        <span key={store.store_id}>{store.name}</span>
                      ))}
                </div>
              );

            case "active":
              return (
                <div className="pr-2">
                  {data?.active ? (
                    <Chip size="sm" className="bg-[#AEE9D1]">
                      Active
                    </Chip>
                  ) : (
                    <Chip size="sm" className="bg-[#FFD79D]">
                      Deactivated
                    </Chip>
                  )}{" "}
                </div>
              );
            case "permissions":
              return (
                <Chip
                  size="sm"
                  className={`border-none bg-[#A4E8F2] text-sm capitalize`}
                >
                  {data.permissions?.location?.all_locations
                    ? "All locations"
                    : ` ${
                        data.permissions?.location?.location_ids?.length ?? 0
                      } locations`}
                </Chip>
              );

            case "created_at":
              return (
                <p className="pl-3">
                  {new Date(data.created_at).toLocaleDateString() || ""}
                </p>
              );
            case "action":
              return (
                <Dropdown>
                  <DropdownItem
                    key={"update_password"}
                    onPress={() => {
                      setSelectedUser(data as User);
                      updatePasswordModalController.openModal();
                    }}
                  >
                    Update password
                  </DropdownItem>
                  <DropdownItem
                    key={"update_user_type"}
                    onPress={() => {
                      setSelectedUser(data as User);
                      updateTypeModalController.openModal();
                    }}
                  >
                    Update user type
                  </DropdownItem>
                  <DropdownItem
                    key={"update_user_access_level"}
                    onPress={() => {
                      setSelectedUser(data as User);
                      updateAccessLevelModalController.openModal();
                    }}
                  >
                    Update access level
                  </DropdownItem>
                  <DropdownItem
                    key={"assign_Store"}
                    onPress={() => {
                      setSelectedUser(data as User);
                      assignToStoreModalController.openModal();
                    }}
                  >
                    Assign to store
                  </DropdownItem>
                  <DropdownItem
                    key={"disable"}
                    onPress={() => {
                      setSelectedUser(data as User);
                      disableUserModalController.openModal();
                    }}
                  >
                    <p
                      className={
                        data.active ? "text-[#D72C0D]" : "text-[#44a17c]"
                      }
                    >
                      {data.active ? "Disable" : "Activate"}
                    </p>
                  </DropdownItem>

                  <DropdownItem
                    key={"delete"}
                    onPress={() => {
                      setSelectedUser(data as User);
                      deleteUserModalController.openModal();
                    }}
                  >
                    <p className={"text-[#D72C0D]"}>Delete</p>
                  </DropdownItem>
                </Dropdown>
              );
            default:
              return data[field.name];
          }
        }}
      />

      <UserPasswordUpdateModal
        controller={updatePasswordModalController}
        user={selectedUser}
      />
      <UserTypeUpdateModal
        controller={updateTypeModalController}
        user={selectedUser}
        userTypes={Object.values(userTypeFilters).filter(
          (t) => t !== userTypeFilters["All types"],
        )}
      />

      <UpdateUserAccessLevelModal
        controller={updateAccessLevelModalController}
        user={selectedUser}
      />
      <AssignUserToStoreModal
        controller={assignToStoreModalController}
        user={selectedUser}
      />

      <ConfirmationModal
        isOpen={disableUserModalController.isOpen}
        onOpenChange={disableUserModalController.onOpenChange}
        onClose={disableUserModalController.closeModal}
        title={`${selectedUser?.active ? "Disable" : "Activate"} user?`}
        successButtonLoader={updateUser.isPending}
        handleSubmit={disableUserHandler}
      >
        <p className="py-2">
          {" "}
          Are you sure you want to{" "}
          {selectedUser?.active ? "Disable" : "Activate"} this user?
        </p>
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={deleteUserModalController.isOpen}
        onOpenChange={deleteUserModalController.onOpenChange}
        onClose={deleteUserModalController.closeModal}
        customTitle={<p className="text-[#D72C0D]">Delete user?</p>}
        successButtonLoader={updateUser.isPending}
        handleSubmit={() => {
          if (!selectedUser) return;

          deleteUser.mutate(selectedUser.user_id, {
            onSuccess: (data) => {
              const temp = [...users!];
              const updatedDate = temp.filter(
                (u) => u.user_id !== data?.user.user_id,
              );
              localStorage.setItem(
                sessionConfig.users,
                JSON.stringify(updatedDate),
              );
              deleteUserModalController.closeModal();
            },
          });
        }}
      >
        <p className="py-2">
          Warning: Are you sure you want to delete this user?
        </p>
      </ConfirmationModal>
      <style>
        {`
        .animate {
          transform: translateY(-50%);
        }
        `}
      </style>
    </>
  );
};

export default UsersData;
