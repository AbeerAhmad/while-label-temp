import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import type { FC } from "react";
import React, { useEffect, useState } from "react";
import { AiFillInfoCircle } from "react-icons/ai";

import { PLAN_PRICING, PLAN_TYPE } from "@/config/constants";
import { PlanType } from "@/types";
import { ModalHook } from "@/types/UseModal";

import Carousel from "../v2/Carousel/Carousel";
import Chip from "../v2/Chip";
import Modal from "../v2/Modal";

type Props = {
  featuresController: ModalHook<{
    plan: PlanType;
  }>;
};

const PlanFeatures: FC<Props> = ({ featuresController }) => {
  const [pricingPlan, setPricingPlan] = useState<PlanType>();
  const isProPlan = featuresController.modalData?.plan.type === PLAN_TYPE.PRO;

  useEffect(() => {
    if (featuresController.modalData?.plan)
      setPricingPlan(featuresController.modalData?.plan);
  }, [featuresController.modalData]);

  const gridItems = [
    { src: "/onboarding/giftCard.png", title: "eGift cards & Store credits" },
    {
      src: "/onboarding/pushNotification.png",
      title: "Transactional push notifications",
    },
    { src: "/onboarding/promoCode.png", title: "Promo codes & discounting" },
    { src: "/onboarding/banner.png", title: "Promotional banners" },
    { src: "/onboarding/delivery.png", title: "3rd party delivery service" },
  ];

  return (
    <Modal
      onOpen={featuresController.openModal}
      isOpen={featuresController.isOpen}
      onOpenChange={featuresController.onOpenChange}
      onClose={featuresController.closeModal}
      showFooterDivider
      size="full"
      baseClass="overflow-y-auto"
      showSuccessButton={false}
      showOpenButton={false}
      showModalFooter={false}
      title={
        <div>
          <div className="flex items-center gap-2 text-xl md:text-3xl">
            <h1>${pricingPlan?.price}/mo</h1>
            <Chip
              className="bg-[#E4E5E7] font-medium text-[#6D7175]"
              radius="sm"
            >
              {isProPlan ? "Pro" : "Starter"}
            </Chip>
          </div>
          <div className="flex items-center gap-2 ">
            <AiFillInfoCircle size={20} />
            <h4 className="text-sm font-normal">
              $
              {isProPlan
                ? PLAN_PRICING.pro_location_price
                : PLAN_PRICING.starter_location_price}
              /mo for each additional location
            </h4>
          </div>
        </div>
      }
      successButtonLabel="Done"
    >
      <div className="relative size-full bg-white">
        <h1 className="flex w-full items-center justify-center px-2 text-center text-3xl font-medium">
          Features
        </h1>
        <div className="">
          <Carousel
            arrows={false}
            swipeable={false}
            draggable={false}
            showButton={isProPlan}
            showDots
            itemClass="w-full flex item-center justify-center"
            renderButtonGroupOutside
            responsive={{
              mobile: {
                breakpoint: { max: 4000, min: 0 },
                items: 1,
              },
            }}
          >
            {isProPlan && (
              <div className=" flex w-full flex-col items-center gap-4 pt-10">
                <h1 className="px-2 text-center text-xl font-medium md:max-w-[35%] md:px-0 md:text-3xl md:font-semibold">
                  Local subscriptions made easy
                </h1>
                <p className="px-6 text-center md:px-0">
                  Effortlessly offer subscriptions to your clientele and foster
                  customer loyalty.
                </p>
                <Carousel>
                  {[
                    "/onboarding/subscriptions1.png",
                    "/onboarding/subscriptions2.png",
                    "/onboarding/subscriptions3.png",
                    "/onboarding/subscriptions4.png",
                  ].map((value) => {
                    {
                      return (
                        <Image
                          key={value}
                          as={NextImage}
                          src={value}
                          width={250}
                          height={250}
                          alt={`image-${value}`}
                          className=" object-contain"
                        />
                      );
                    }
                  })}
                </Carousel>
              </div>
            )}
            {isProPlan && (
              <div className=" flex w-full flex-col items-center gap-4 pt-10">
                <h1 className="px-2 text-center text-xl font-medium md:max-w-[35%] md:px-0 md:text-3xl md:font-semibold">
                  Make phones buzz with push notification
                </h1>
                <p className="px-4 text-center md:px-0">
                  Armed with that rich customer data, you can send timely push
                  notifications that bring guests back for more.
                </p>

                <Carousel>
                  {[
                    "/onboarding/notification1.png",
                    "/onboarding/notification2.png",
                    "/onboarding/notification3.png",
                    "/onboarding/notification4.png",
                  ].map((value) => {
                    {
                      return (
                        <Image
                          key={value}
                          as={NextImage}
                          src={value}
                          width={250}
                          height={250}
                          alt={`image-${value}`}
                          className=" object-contain"
                        />
                      );
                    }
                  })}
                </Carousel>
              </div>
            )}
            <div className={`w-full ${!isProPlan ? "pt-8" : ""}`}>
              <Carousel>
                {gridItems.map((item) => (
                  <div className="rounded-lg border-1 px-10" key={item.src}>
                    <div className="flex items-center justify-center border-b py-5 text-center">
                      <h1 className="text-lg font-medium md:text-xl">
                        {item.title}
                      </h1>
                    </div>
                    <div className="flex w-full items-center justify-center pt-4">
                      <Image
                        as={NextImage}
                        src={item.src}
                        width={250}
                        height={250}
                        alt={`image`}
                        className="object-contain"
                      />
                    </div>
                  </div>
                ))}
              </Carousel>
            </div>
          </Carousel>
        </div>
      </div>
    </Modal>
  );
};

export default PlanFeatures;
