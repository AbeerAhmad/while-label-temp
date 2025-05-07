import { Divider, Link } from "@nextui-org/react";
import Image from "next/image";
import type { FC } from "react";
import React from "react";

import Accordion from "@/components/v2/Accordion";
import Button from "@/components/v2/Button";
import Card from "@/components/v2/Card";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import sessionConfig from "@/config/session";
import { useDeleteNotificationTemplate } from "@/hooks/mutations/notifications/useNotificationTemplateMutation";
import { useGetNotificationTemplates } from "@/hooks/queries/notifications/useNotificationTemplateQuery";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { DynamicNotificationsTemplatesType } from "@/types/Notification";
import { getFromLocalStorage } from "@/utils";

import CreateDynamicNotification from "./CreateDynamicNotification";

const DynamicNotifications: FC = () => {
  const { data: store } = useGetActiveStore();
  const { data } = useGetNotificationTemplates();
  const deleteNotification = useDeleteNotificationTemplate();
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const notificationTemplates = data?.notification_templates ?? [];

  const createDynamicNotificationController = useModal<{
    isEdit: boolean;
    template: DynamicNotificationsTemplatesType | undefined;
  }>();
  const deleteDynamicNotificationController = useModal<{
    notificationId: string;
  }>();
  const toast = useToast();
  const { hasPermission } = usePermissions(user);

  const createNotificationTemplatePermission = hasPermission(
    "notificationTemplate:create",
  );
  const updateNotificationTemplatePermission = hasPermission(
    "notificationTemplate:update",
  );

  return (
    <div className="">
      <div className="bg-white sm:p-0">
        <Accordion
          showOpenAccordion={false}
          textValue="Dynamic notifications"
          title={
            <div className="flex w-full flex-col  items-start justify-start gap-2 md:flex-row md:items-center md:justify-between md:gap-0">
              <h1 className="text-lg font-medium">Dynamic notifications</h1>
              <Button
                isDisabled={!createNotificationTemplatePermission}
                onClick={() => {
                  createDynamicNotificationController.openModal({
                    isEdit: false,
                    template: undefined,
                  });
                }}
                data-cy={"create_a_template"}
              >
                Create a template
              </Button>
            </div>
          }
          data-cy={"dynamic_notifications"}
        >
          {notificationTemplates.length === 0 ? (
            <h1 className="py-2 text-base font-light">
              Create notification templates designed for scheduled dispatch to
              your customers
            </h1>
          ) : (
            <div className="flex flex-col gap-4 py-2">
              {notificationTemplates.map((template, index) => {
                return (
                  <Card
                    baseClass="p-2"
                    bodyClass="pt-1"
                    key={template?.notification_template_id}
                    cardHeader={
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex w-full items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="size-6">
                              <Image
                                src={"/svg/cake.svg"}
                                alt="icon"
                                width={24}
                                height={24}
                              />
                            </div>
                            <h1 className="font-medium capitalize">{`${template?.type} notifications`}</h1>
                          </div>
                          <div className="flex items-center gap-4 pr-4">
                            <Link
                              isDisabled={!updateNotificationTemplatePermission}
                              onClick={() => {
                                createDynamicNotificationController.openModal({
                                  isEdit: true,
                                  template: template,
                                });
                              }}
                              className="cursor-pointer  text-sm text-[#2C6ECB]"
                              data-cy={`edit_dynamic_notification_${index}`}
                            >
                              Edit
                            </Link>
                            <Link
                              isDisabled={!updateNotificationTemplatePermission}
                              onClick={() => {
                                deleteDynamicNotificationController.openModal({
                                  notificationId:
                                    template?.notification_template_id,
                                });
                              }}
                              className="cursor-pointer  text-sm text-[#D82C0D]"
                              data-cy={`delete_dynamic_notification_${index}`}
                            >
                              Delete
                            </Link>
                          </div>
                        </div>
                        <h1 className="text-sm font-medium">
                          Send to{" "}
                          {template?.data?.group_ids
                            ? "- Customer segments/groups"
                            : ""}
                        </h1>
                        <h1 className="text-sm">{template?.data?.sent_to}</h1>
                        <div className="pt-2">
                          <Divider />
                        </div>
                      </div>
                    }
                    footerClass="pt-0"
                    cardFooter={
                      <div className="text-sm">
                        <h1 className="font-medium">Send via</h1>
                        <h1>Mobile push notification</h1>
                      </div>
                    }
                  >
                    <div className="flex flex-col gap-2">
                      <h1 className="text-sm font-medium">Message</h1>
                      <div className="flex items-center gap-2 text-sm">
                        <h1 className="font-medium">Subject:</h1>
                        <p>{template?.title}</p>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <h1 className="font-medium">Body:</h1>
                        <p>{template?.body}</p>
                      </div>
                      {!!template?.coupon_code && (
                        <div className="flex items-center gap-6 text-sm">
                          <h1 className="font-medium">Coupon code:</h1>
                          <p>{template?.coupon_code}</p>
                        </div>
                      )}
                      <div className="pt-2">
                        <Divider />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </Accordion>
      </div>
      <CreateDynamicNotification
        isDisabled={
          createDynamicNotificationController.modalData?.isEdit
            ? !updateNotificationTemplatePermission
            : !createNotificationTemplatePermission
        }
        dynamicNotificationController={createDynamicNotificationController}
        store={store}
        key={"dynamic_notifications"}
      />

      <ConfirmationModal
        isDisabled={!updateNotificationTemplatePermission}
        onOpen={deleteDynamicNotificationController.openModal}
        isOpen={deleteDynamicNotificationController.isOpen}
        onOpenChange={deleteDynamicNotificationController.onOpenChange}
        onClose={deleteDynamicNotificationController.closeModal}
        title="Delete dynamic notification template?"
        successButtonLoader={deleteNotification.isPending}
        handleSubmit={() => {
          deleteNotification.mutate(
            String(
              deleteDynamicNotificationController.modalData?.notificationId,
            ),
            {
              onSuccess: () => {
                deleteDynamicNotificationController.closeModal();
                toast.success("Template deleted");
              },
            },
          );
        }}
        confirmButtonCyLabel={"confirm_delete_dynamic_notification"}
      >
        <h1 className="py-4">
          Are you sure you want to delete this notification template?
        </h1>
      </ConfirmationModal>
    </div>
  );
};

export default DynamicNotifications;
