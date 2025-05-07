import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import { useRouter } from "next/router";
import type { FC } from "react";
import React from "react";

import Carousel from "@/components/v2/Carousel/Carousel";
import Modal from "@/components/v2/Modal";
import { sortLayoutTabData, themeImages } from "@/config/constants";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";
import useModal from "@/hooks/v2/useModal";

import ThemeCard from "../../AdvanceStudio/components/ThemeCard";
import Accordion from "../../v2/Accordion";

const AppTemplates: FC = () => {
  const router = useRouter();
  const { theme } = useAdvanceLayout();
  const viewDesingModal = useModal();
  return (
    <>
      <div className="bg-white sm:p-0">
        <Accordion
          showOpenAccordion={true}
          contentClass="border-t border-pd-gray-300 px-0"
          textValue="Floating Buttons"
          title={"App template"}
        >
          <div className="mx-2 my-[30px] flex flex-wrap items-center justify-center gap-[20px] md:mx-0">
            {sortLayoutTabData(theme?.id ?? 1).map((item, index) => {
              return (
                <ThemeCard
                  item={item}
                  onApply={() => true}
                  isApplied={index == 0}
                  key={index}
                  onCustomize={() => router.push("/dashboard/advance-studio")}
                  customView={item?.showCustomize}
                  onPreview={() => {
                    viewDesingModal?.openModal();
                  }}
                />
              );
            })}
          </div>
        </Accordion>
      </div>
      <Modal
        isOpen={viewDesingModal.isOpen}
        onClose={viewDesingModal.closeModal}
        onOpenChange={viewDesingModal.onOpenChange}
        onOpen={viewDesingModal.openModal}
        title="Creative template preview"
        placement="top"
        size="full"
        showModalFooter={false}
        showOpenButton={false}
      >
        <div className="relative size-full bg-white">
          <div className="">
            <Carousel
              arrows={false}
              swipeable={false}
              draggable={false}
              showButton={false}
              itemClass="w-full flex item-center justify-center"
              renderButtonGroupOutside={false}
              responsive={{
                mobile: {
                  breakpoint: { max: 4000, min: 0 },
                  items: 1,
                },
              }}
            >
              <div className=" flex w-full flex-col items-center gap-4 pt-10">
                <Carousel>
                  {themeImages.map((value) => {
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
            </Carousel>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AppTemplates;
