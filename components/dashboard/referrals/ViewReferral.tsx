import { Divider } from "@nextui-org/react";
import React, { FC, useState } from "react";
import { BsFillPersonFill } from "react-icons/bs";
import { formatPhoneNumber } from "react-phone-number-input";

import Button from "@/components/v2/Button";
import Modal from "@/components/v2/Modal";
import {
  useGetCustomerByExternalId,
  useGetCustomerLoyalty,
} from "@/hooks/queries/customers/useCustomersQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import useSkeleton from "@/hooks/v2/useSkeleton";
import useToast from "@/hooks/v2/useToast";
import { NotificationObject } from "@/types";
import { ModalHook } from "@/types/UseModal";
import { getErrorMessage } from "@/utils";

import CreateNotification from "../Notifications/CreateNotification";
import NotificationTemplate from "../Notifications/NotificationTemplate";

type Props = {
  controller: ModalHook<{ id: string }>;
};

const ViewReferral: FC<Props> = ({ controller }) => {
  const { data: store } = useGetActiveStore();
  const { data, isError, isLoading, isPlaceholderData, error } =
    useGetCustomerByExternalId(controller?.modalData?.id);

  const { data: loyaltyPoints, isFetching: isFetchingLoyalty } =
    useGetCustomerLoyalty(data?.customer?.customer_id ?? "");

  const [defaultSendNotificationValues, setDefaultSendNotificationValues] =
    useState<NotificationObject>({
      title: "",
      body: "",
    });

  const sendNotificationModalController = useModal();
  const notificationTemplateModalController = useModal();

  const toast = useToast();

  const skeleton = useSkeleton();

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div>
      <Modal
        onOpen={controller.openModal}
        isOpen={controller.isOpen}
        onOpenChange={controller.onOpenChange}
        onClose={controller.closeModal}
        showOpenButton={false}
        scrollBehavior="inside"
        size="sm"
        placement="top"
        bodyClass="p-0"
        headerClass="w-full p-0 m-0 bg-[#F0F0F0] rounded-xl"
        title={
          <div className="flex max-h-32 w-full items-center justify-center overflow-y-clip ">
            <BsFillPersonFill className="mt-8" size={200} color="#5C5F62" />
          </div>
        }
        showSuccessButton={false}
        showModalFooter={false}
        handleSubmit={controller.closeModal}
      >
        {isLoading || isPlaceholderData ? (
          skeleton.list()
        ) : (
          <div className="flex w-full flex-col items-center justify-center gap-2 pt-3">
            <div className="flex flex-col items-center justify-center px-8">
              <div className="flex gap-2 ">
                <h1 className="text-2xl font-medium">
                  {data?.customer?.first_name ?? ""}
                  &nbsp;
                  {data?.customer?.last_name ?? ""}
                </h1>
              </div>

              <p className="text-pd-gray-550">{data?.customer?.email ?? ""}</p>
              <p className="text-sm text-pd-gray-550">
                {formatPhoneNumber(data?.customer?.phone ?? "")}
              </p>
            </div>
            {data?.customer?.loyalty_account_id && (
              <>
                <Divider />
                <div className=" flex w-full items-center justify-between p-2 px-5 ">
                  <h4 className="font-medium">Loyalty Point</h4>
                  <p className="font-normal">
                    {isFetchingLoyalty ? "loading..." : loyaltyPoints || "0"}
                  </p>
                </div>
              </>
            )}
            <Divider />
            <div className="flex w-full items-center justify-center gap-2 py-4">
              <Button
                onClick={() => {
                  if (data?.customer) {
                    sendNotificationModalController.openModal();
                  }
                }}
              >
                Send a push notification
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {sendNotificationModalController.isOpen && (
        <CreateNotification
          selectedTemplate={defaultSendNotificationValues}
          sendToCustomer
          customer={data?.customer}
          onChooseTemplate={() => {
            notificationTemplateModalController.openModal();
          }}
          sendNotificationModalController={sendNotificationModalController}
          store={store}
        />
      )}
      {notificationTemplateModalController.isOpen && (
        <NotificationTemplate
          onSubmit={(title: string, body: string) => {
            setDefaultSendNotificationValues({ title, body });
            notificationTemplateModalController.closeModal();
          }}
          notificationTemplateModalController={
            notificationTemplateModalController
          }
          onBackPress={() => {
            notificationTemplateModalController.closeModal();
          }}
        />
      )}
    </div>
  );
};

export default ViewReferral;
