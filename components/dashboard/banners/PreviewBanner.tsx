import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import React, { FC, useState } from "react";
import { PiMegaphoneSimpleBold } from "react-icons/pi";

import { Sphere } from "@/components/svg/Sphere";
import Button from "@/components/v2/Button";
import Modal from "@/components/v2/Modal";
import {
  CONSUMER_NOTIFICATION_IMAGE_TYPES,
  CONSUMER_NOTIFICATION_TYPES,
} from "@/config/constants";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import Announcements from "@/public/svg/announcements.svg";
import PopUpBannerIcon from "@/public/svg/pop-up-banner.svg";
import { PreviewBannerController } from "@/types/ConsumerNotifications";
import { ModalHook } from "@/types/UseModal";
import { truncateText } from "@/utils";
import { getHSLValues, hexToHsl } from "@/utils/hexRgbConverter";

type Props = {
  controller: ModalHook<PreviewBannerController>;
};
const PreviewBanner: FC<Props> = ({ controller }) => {
  const { data: store } = useGetActiveStore();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const primaryColorHSLValues = hexToHsl(store?.primary_color || "#0171EA");

  const isPopUpBanner =
    controller?.modalData?.type ===
      CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"] ||
    controller?.modalData?.type ===
      CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"];

  const renderIcon = (type: string) => {
    switch (type) {
      case CONSUMER_NOTIFICATION_TYPES.ANNOUNCEMENTS:
        return <Announcements color={store?.primary_color} />;
      case CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Display once"]:
      case CONSUMER_NOTIFICATION_TYPES["Pop-up banner - Scheduled"]:
        return controller?.modalData?.style_type ===
          CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE ? (
          <Image
            src={
              controller?.modalData?.image ||
              controller?.modalData?.images[currentImageIndex]
            }
            as={NextImage}
            width={240}
            height={320}
            alt="iphone-frame"
            className="rounded-none object-contain "
          />
        ) : (
          <PopUpBannerIcon
            width={"15rem"}
            height={100}
            color={store?.primary_color}
          />
        );

      default:
        return null;
    }
  };
  return (
    <Modal
      onOpen={controller.openModal}
      isOpen={controller.isOpen}
      onOpenChange={controller.onOpenChange}
      onClose={controller.closeModal}
      size="full"
      showDivider={false}
      baseClass="overflow-y-auto"
      showSuccessButton={false}
      showOpenButton={false}
      showModalFooter={false}
    >
      <div className="relative flex flex-col items-center justify-center">
        <div className="relative h-full min-w-max">
          <Image
            src={"/svg/iphone-frame.svg"}
            as={NextImage}
            width={350}
            height={650}
            alt="iphone-frame"
            className="object-contain"
          />
          {isPopUpBanner ? (
            <>
              <div className="absolute left-10 top-[1.6rem] z-10 h-[36.9rem] w-[17rem] rounded-3xl bg-[#111213] opacity-30" />
              {[
                CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE,
                CONSUMER_NOTIFICATION_IMAGE_TYPES.VIDEO,
              ].includes(controller?.modalData?.style_type ?? "") ? (
                <div className="absolute left-14 top-[5.3rem] z-10 h-[30rem] w-60  rounded-md bg-white">
                  <div className="flex h-full items-start">
                    <div className="flex h-[30rem] max-w-fit flex-col items-center  ">
                      <div className="w-full">
                        {controller?.modalData?.style_type ===
                        CONSUMER_NOTIFICATION_IMAGE_TYPES.IMAGE ? (
                          renderIcon(controller?.modalData?.type)
                        ) : (
                          <iframe
                            width="100%"
                            height="100%"
                            src={`https://www.youtube.com/embed/${controller?.modalData?.video}`}
                            title="How to add Google Maps review to your mobile app"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          ></iframe>
                        )}
                      </div>
                      <div className="flex w-full flex-1 flex-col items-center  bg-[#0171EA]">
                        <div className="mt-2 flex gap-1">
                          {controller?.modalData?.images?.map((_, index) => {
                            return (
                              <div
                                key={index}
                                className={`size-2 rounded-full ${
                                  currentImageIndex === index
                                    ? "bg-[#A1782B]"
                                    : "bg-[#F0F0F0]"
                                }`}
                                role="presentation"
                                onClick={() => setCurrentImageIndex(index)}
                              />
                            );
                          })}
                        </div>
                        <div className="flex w-full flex-1 flex-col items-center justify-between bg-[#0171EA]">
                          <p className="w-full break-words p-3 text-center text-white">
                            {truncateText(controller?.modalData?.body, 90)}
                          </p>
                          <div className="py-3">
                            <Button
                              radius="full"
                              style={{
                                borderColor: store?.primary_color,
                                color: store?.primary_color,
                              }}
                              className="w-52 bg-white text-[#0171EA] "
                            >
                              Dismiss
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="absolute left-14 top-[10.6rem] z-10 h-72 w-60  rounded-md bg-white">
                  <div className="flex h-full items-start">
                    <div className="flex h-60 max-w-fit flex-col items-center justify-between gap-2">
                      <div className="max-w-60 ">
                        {renderIcon(controller?.modalData?.type)}
                      </div>
                      <p className="max-w-60 break-words px-3 text-center">
                        {truncateText(controller?.modalData?.body, 90)}
                      </p>
                      <div className="pt-2">
                        <Button
                          variant="bordered"
                          radius="full"
                          style={{
                            borderColor: store?.primary_color,
                            color: store?.primary_color,
                          }}
                          className="w-52"
                        >
                          Dismiss
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div
              className="absolute left-[3.9rem] top-[14.6rem] z-10 h-[90px] w-[14.2rem] rounded-[13px] shadow"
              style={{
                backgroundColor: getHSLValues(primaryColorHSLValues, 91),
              }}
            >
              {controller?.modalData?.style_type === "image" ? (
                <div className="flex h-[4.9rem] items-center">
                  <div className="flex max-h-full w-[13.9rem] items-center justify-between gap-2">
                    <div className="w-full  p-2 text-[0.6rem]">
                      <span>
                        {truncateText(String(controller?.modalData?.body), 75)}
                      </span>
                      {controller.modalData?.link &&
                        controller.modalData.link?.url && (
                          <Button isDisabled>
                            {controller.modalData.link?.button_text}
                          </Button>
                        )}
                    </div>
                    <div>
                      <Image
                        src={controller?.modalData?.image}
                        as={NextImage}
                        width={70}
                        height={87.5}
                        alt="banner-image"
                        className="rounded-none rounded-r-lg object-cover "
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full">
                  <div className="relative min-h-full w-full overflow-hidden">
                    <div className="flex w-28 flex-col gap-2 p-2">
                      <p className="z-[999] text-wrap text-[0.6rem]">
                        {truncateText(String(controller?.modalData?.body), 75)}
                      </p>
                      {controller.modalData?.link &&
                        controller.modalData.link?.url && (
                          <div>
                            <Button
                              className="z-[999] h-auto p-0"
                              style={{
                                backgroundColor:
                                  store?.primary_color || "#0171EA",
                              }}
                            >
                              <span className="text-[0.6rem] text-white">
                                {controller.modalData.link?.button_text}
                              </span>
                            </Button>
                          </div>
                        )}
                    </div>
                    <Sphere
                      color={getHSLValues(primaryColorHSLValues, 88)}
                      className="absolute right-0 top-[-15%] size-[165px]"
                    />
                    <Sphere
                      color={getHSLValues(primaryColorHSLValues, 85)}
                      className="absolute right-[7%] top-[3%] size-[133px]"
                    />
                    <Sphere
                      color="white"
                      className="absolute right-[20%] top-[20%] size-[79.8px]"
                    />
                    <Sphere
                      color={getHSLValues(primaryColorHSLValues, 90)}
                      className="absolute right-[44%] top-[22%] size-[24.2447px]"
                    />
                    <Sphere
                      color={getHSLValues(primaryColorHSLValues, 90)}
                      className="absolute bottom-[2%] right-[43%] size-[24.2447px]"
                    />
                    <div className="absolute right-[31%] top-[50%]">
                      <PiMegaphoneSimpleBold
                        size={28.174}
                        color={getHSLValues(primaryColorHSLValues, 70)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
export default PreviewBanner;
