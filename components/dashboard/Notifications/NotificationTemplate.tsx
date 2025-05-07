import { Divider } from "@nextui-org/react";
import Image from "next/image";
import type { FC } from "react";
import React, { useState } from "react";

import Modal from "@/components/v2/Modal";
import Radio from "@/components/v2/Radio";
import RadioGroup from "@/components/v2/RadioGroup";
import { NOTIFICATION_TEMPLATES } from "@/config/constants";
import { CustomerNotificationType } from "@/types";
import { ModalHook } from "@/types/UseModal";

const NotificationTemplate: FC<{
  onSubmit: (title: string, body: string) => void;
  onBackPress: () => void;
  notificationTemplateModalController: ModalHook;
}> = ({ onSubmit, onBackPress, notificationTemplateModalController }) => {
  const [selectedTemplate, setSelectedTemplate] = useState("new_seasonal_menu");

  const handleSubmit = () => {
    if (selectedTemplate) {
      const value =
        NOTIFICATION_TEMPLATES[
          selectedTemplate as keyof CustomerNotificationType
        ];
      onSubmit(value?.title, value?.body);
    }
  };
  return (
    <Modal
      baseClass="mx-0"
      successDataCy="notification_template_submit"
      onOpen={notificationTemplateModalController.openModal}
      isOpen={notificationTemplateModalController.isOpen}
      onOpenChange={notificationTemplateModalController.onOpenChange}
      onClose={notificationTemplateModalController.closeModal}
      showOpenButton={false}
      showFooterDivider={true}
      size="4xl"
      scrollBehavior="inside"
      headerClass="py-0"
      placement="top"
      title={
        <div className="flex items-center gap-4 bg-white">
          <button
            onClick={onBackPress}
            className=" flex h-full cursor-pointer items-center gap-2 py-4"
          >
            <div className="w-[20px] md:w-[25px]">
              <Image
                width={25}
                height={25}
                src={"/svg/back-button-exit.svg"}
                alt="exit"
              />
            </div>
            <p className="text-base font-normal text-[#202223]">Back</p>
          </button>
          <h3 className="border-l border-[#E1E3E5] py-4 pl-3 text-base font-medium md:text-lg">
            Choose from existing message templates
          </h3>
        </div>
      }
      successButtonLabel="Done"
      handleSubmit={handleSubmit}
    >
      <div className="size-full py-4">
        <RadioGroup
          value={selectedTemplate}
          onValueChange={(value: string) => {
            setSelectedTemplate(value);
          }}
        >
          <div className="flex  w-full flex-col gap-4">
            {Object.keys(NOTIFICATION_TEMPLATES)?.map((item, index: number) => (
              <div key={index}>
                {index > 0 && <Divider />}
                <Radio
                  data-cy={item}
                  value={item}
                  description={
                    <p className="text-sm text-pd-gray-550">
                      {
                        NOTIFICATION_TEMPLATES[
                          item as keyof CustomerNotificationType
                        ].body
                      }
                    </p>
                  }
                >
                  <h3 className="text-sm font-medium capitalize">
                    {
                      NOTIFICATION_TEMPLATES[
                        item as keyof CustomerNotificationType
                      ].title
                    }
                  </h3>
                </Radio>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>
    </Modal>
  );
};

export default NotificationTemplate;
