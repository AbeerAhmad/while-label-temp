import type { FC } from "react";
import React, { useEffect, useState } from "react";
import { BiX } from "react-icons/bi";

import FilterableSelect from "@/components/v2/FilterableSelect";
import { useUpdateUser } from "@/hooks/mutations/admin/user/useUserMutation";

import sessionConfig from "../../../config/session";
import useToast from "../../../hooks/v2/useToast";
import serverApi from "../../../lib/apiInstances/serverApi";
import { Store, User } from "../../../types";
import { ModalHook } from "../../../types/UseModal";
import {
  getErrorMessage,
  getFromLocalStorage,
  isNullOrEmpty,
} from "../../../utils";
import Modal from "../../v2/Modal";

const AssignUserToStoreModal: FC<{
  controller: ModalHook;
  user: User | null;
}> = ({ controller, user }) => {
  const users = getFromLocalStorage<User[]>(sessionConfig.users);
  const fullName = `${String(user?.first_name)} ${String(user?.last_name)}`;

  const [storeName, setStoreName] = useState("");
  const [selectedStoreIds, setStoreIds] = useState<string[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const updateUser = useUpdateUser();

  const toast = useToast();

  const updateUserHandler = () => {
    if (!selectedStoreIds.length) {
      return;
    }

    updateUser.mutate(
      {
        payload: { store_ids: [...selectedStoreIds] },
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

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await serverApi.get("/admin/stores", {
          ...(!isNullOrEmpty(storeName) && { params: { q: storeName } }),
        });
        setStores((data?.stores as Store[]) ?? []);
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    })();
  }, [storeName]);

  useEffect(() => {
    if (user?.store_ids?.length) {
      setStoreIds([...user.store_ids]);
    }
  }, [user]);

  return (
    <div>
      <Modal
        wrapperClass="!w-full"
        showOpenButton={false}
        className="!h-96 !w-full "
        backdropClass="!h-full !w-full"
        size="3xl"
        placement="top"
        isOpen={controller.isOpen}
        onOpenChange={controller.onOpenChange}
        onClose={controller.closeModal}
        title={`Assign ${fullName} to a store`}
        handleSubmit={updateUserHandler}
        successButtonLabel="update"
        closeButtonLabel="cancel"
        successButtonLoader={updateUser.isPending}
      >
        <div className="flex h-full flex-col">
          <FilterableSelect
            useSelectStyle
            buttonLabel="Select a store"
            aria-label="Select a store"
            data={stores.map((s) => ({
              label: s.name,
              value: s.name,
              key: s.store_id,
            }))}
            selectionMode="multiple"
            parentSelectedKeys={selectedStoreIds}
            onSelectionChange={(keys: string[]) => {
              setStoreIds(keys);
            }}
            setSearchValue={setStoreName}
          />
          <div className="size-full">
            <div className="mt-4 flex h-40 flex-col gap-2 overflow-auto">
              {stores
                .filter((s) => selectedStoreIds.includes(s.store_id))
                .map((store, index) => {
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between break-all px-4"
                    >
                      {store.name}
                      <div>
                        <BiX
                          size={18}
                          onClick={() =>
                            setStoreIds(
                              selectedStoreIds.filter(
                                (s) => s !== store.store_id,
                              ),
                            )
                          }
                          className="hover:cursor-pointer"
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AssignUserToStoreModal;
