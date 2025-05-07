import type { FC } from "react";
import React, { useState } from "react";

import { useUpdateUser } from "@/hooks/mutations/admin/user/useUserMutation";

import sessionConfig from "../../../config/session";
import { User } from "../../../types";
import { ModalHook } from "../../../types/UseModal";
import { getFromLocalStorage } from "../../../utils";
import Modal from "../../v2/Modal";
import Select from "../../v2/Select";

const UserAccessLevels = [
  { key: "owner", value: "owner", label: "Owner" },
  {
    key: "general_manager",
    value: "general_manager",
    label: "General manager",
  },
  { key: "manager", value: "manager", label: "Manager" },
  { key: "employee", value: "employee", label: "employee" },
];
const UpdateUserAccessLevelModal: FC<{
  controller: ModalHook;
  user: User | null;
}> = ({ controller, user }) => {
  const users = getFromLocalStorage<User[]>(sessionConfig.users);

  const [userAccessLevel, setUserAccessLevel] = useState(
    String(user?.access_level),
  );

  const updateUser = useUpdateUser();

  const updateUserHandler = () => {
    if (!userAccessLevel) {
      return;
    }

    updateUser.mutate(
      {
        payload: { access_level: userAccessLevel },
        userId: String(user?.user_id),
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
          controller.closeModal();
        },
      },
    );
  };

  return (
    <div>
      <Modal
        showOpenButton={false}
        size="3xl"
        wrapperClass="!w-full"
        placement="top"
        backdropClass="!h-full !w-full"
        isOpen={controller.isOpen}
        onOpenChange={controller.onOpenChange}
        onClose={controller.closeModal}
        title={`Update access level`}
        handleSubmit={updateUserHandler}
        successButtonLabel="update"
        closeButtonLabel="cancel"
        successButtonLoader={updateUser.isPending}
      >
        <div className="w-full">
          <Select
            aria-label="access_level"
            label="Access Level"
            value={userAccessLevel}
            data={UserAccessLevels}
            onChange={(event) => setUserAccessLevel(event.target.value)}
            placeholder={user?.access_level}
          />
        </div>
      </Modal>
    </div>
  );
};

export default UpdateUserAccessLevelModal;
