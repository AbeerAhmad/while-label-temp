import { DropdownItem } from "@nextui-org/react";
import { useRouter } from "next/router";
import React, { useState } from "react";

import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useModal from "@/hooks/v2/useModal";
import useToast from "@/hooks/v2/useToast";
import { ModalHook } from "@/types/UseModal";

import { TableHeading } from "../../types";
import { NotificationBannerType } from "../../types/Store";
import Table from "../Table";
import ConfirmationModal from "../v2/ConfirmationModal";
import Dropdown from "../v2/Dropdown";

type DataType = {
  title: string;
  message: string;
  status: boolean;
  type: string;
  expires_at: string;
  action: () => void;
};

type Props = {
  modalController: ModalHook;
  notification?: NotificationBannerType;
  setNotification: React.Dispatch<
    React.SetStateAction<NotificationBannerType | undefined>
  >;
};

const NotificationBannerInfo: React.FC<Props> = ({
  modalController,
  notification,
  setNotification,
}) => {
  const [updating, setUpdating] = useState(false);
  const updateModalController = useModal();
  const deleteModalController = useModal();
  const router = useRouter();
  const toast = useToast();

  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const tableHeading: TableHeading<DataType>[] = [
    { name: "title", displayName: "Title" },
    { name: "message", displayName: "Message" },
    { name: "status", displayName: "Status" },
    { name: "type", displayName: "Type" },
    { name: "expires_at", displayName: "Expiration" },
    { name: "action", displayName: "" },
  ];

  const updateStore = (payload: { [key: string]: any } | null) => {
    setUpdating(true);

    updateAdminStore.mutate(
      {
        notification_banner: payload ? { ...notification, ...payload } : null,
      },
      {
        onSuccess: (data) => {
          setNotification(data?.notification_banner);
          updateModalController.closeModal();
          toast.success("Notification banner updated successfully");
        },
        onSettled: () => {
          setUpdating(false);
        },
      },
    );
  };

  const getStatusLabel = (status: boolean) => {
    if (!status) {
      return (
        <div>
          <div className="flex items-center">
            <span className="rounded-[10px] bg-red-200 px-2 py-[2px] text-center text-xs text-gray-800">
              Deactivated
            </span>
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center">
          <span className="rounded-[10px] bg-green-200 px-2 py-[2px] text-center text-xs text-gray-800">
            Active
          </span>
        </div>
      </div>
    );
  };

  return (
    <div>
      <Table<DataType, NotificationBannerType>
        fields={tableHeading}
        tableData={notification ? [notification] : []}
        limit={1}
        paginationAction={() => () => null}
        keyId="title"
        builder={(field, data) => {
          switch (field.name) {
            case "title":
              return <p className="pl-3">{data.title}</p>;
            case "message":
              return <p className="pl-3">{data.body}</p>;
            case "type":
              return (
                <p className="pl-3 capitalize">{data?.type ?? "default"}</p>
              );
            case "status":
              return getStatusLabel(data.visible);
            case "expires_at":
              if (!data.expires_at) {
                <span>{String(data.expires_at)}</span>;
                return <span>Never expires</span>;
              }

              return (
                <p className="pl-3">
                  {new Date(data.expires_at).toLocaleDateString() ??
                    "Never expire"}
                </p>
              );
            case "action":
              return (
                <div className="relative flex h-full justify-end">
                  <Dropdown>
                    <DropdownItem
                      key={"edit"}
                      onPress={() => modalController.openModal({})}
                    >
                      Edit
                    </DropdownItem>
                    <DropdownItem
                      key={"activate_deactivate"}
                      onPress={updateModalController.openModal}
                    >
                      {data.visible ? "Deactivate" : "Activate"}
                    </DropdownItem>
                    <DropdownItem
                      key={"delete"}
                      onPress={deleteModalController.openModal}
                    >
                      Delete
                    </DropdownItem>
                  </Dropdown>
                </div>
              );
            default:
              return data[field.name];
          }
        }}
      />
      <ConfirmationModal
        title={
          notification?.visible ? "Deactivate Banner?" : "Activate banner?"
        }
        isOpen={updateModalController.isOpen}
        onOpenChange={updateModalController.onOpenChange}
        onClose={updateModalController.closeModal}
        successButtonLoader={updating}
        handleSubmit={() =>
          updateStore({
            ...notification,
            visible: !notification?.visible,
          })
        }
      >
        <p className="py-2">{`Are you sure you want to ${
          notification?.visible ? "hide" : "show"
        } this banner from this store`}</p>
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={deleteModalController.isOpen}
        onOpenChange={deleteModalController.onOpenChange}
        onClose={deleteModalController.closeModal}
        successButtonLoader={updating}
        handleSubmit={() => updateStore(null)}
        title="Delete Banner?"
      >
        <p className="py-2">
          Are you sure you want to delete this banner from this store?
        </p>
      </ConfirmationModal>
    </div>
  );
};

export default NotificationBannerInfo;
