import type { FC } from "react";
import React, { useState } from "react";

import { useUpdateUser } from "@/hooks/mutations/admin/user/useUserMutation";

import sessionConfig from "../../../config/session";
import { User } from "../../../types";
import { ModalHook } from "../../../types/UseModal";
import { getFromLocalStorage } from "../../../utils";
import Modal from "../../v2/Modal";
import Select from "../../v2/Select";

const UserTypeUpdateModal: FC<{
  controller: ModalHook;
  user: User | null;
  userTypes: string[];
}> = ({ controller, user, userTypes }) => {
  const users = getFromLocalStorage<User[]>(sessionConfig.users);

  const [selectedUserType, setSelectedUserType] = useState(String(user?.type));

  const updateUser = useUpdateUser();

  const updateUserHandler = () => {
    if (!selectedUserType) {
      return;
    }

    updateUser.mutate(
      { payload: { type: selectedUserType }, userId: String(user?.user_id) },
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
        title={`Update user type`}
        handleSubmit={updateUserHandler}
        successButtonLabel="update"
        closeButtonLabel="cancel"
        successButtonLoader={updateUser.isPending}
      >
        <div className="w-full">
          <Select
            value={selectedUserType}
            data={userTypes.map((user) => ({
              key: user,
              value: user,
              label: user,
            }))}
            onChange={(event) => setSelectedUserType(event.target.value)}
            placeholder={user?.type}
          />
        </div>
      </Modal>
    </div>
  );
};

export default UserTypeUpdateModal;
