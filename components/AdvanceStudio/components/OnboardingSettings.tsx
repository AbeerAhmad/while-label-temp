import { Divider } from "@nextui-org/react";
import classNames from "classnames";
import getConfig from "next/config";
import type { FC } from "react";
import React, { ChangeEvent, useEffect, useRef } from "react";

import Title from "@/components/PageHeader";
import TabSwitch from "@/components/TabSwitch";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import FileUploadInput from "@/components/v2/FileUploadInput";
import Input from "@/components/v2/Input";
import Select from "@/components/v2/Select";
import Switch from "@/components/v2/Switch";
import TextArea from "@/components/v2/TextArea";
import {
  BUSINESS_VERTICALS,
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import { useAdvanceLayout } from "@/hooks/useAdvanceLayout";
import useFileUpload from "@/hooks/useFileUpload";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { Slide } from "@/types/Store";
import { getFromLocalStorage } from "@/utils";
import AiButton from "@/components/AiButton";
import AiModal from "@/components/AiModal";

const { CDN_URL } = getConfig().publicRuntimeConfig;

const bodyMaxLength = 120;
const headingMaxLength = 50;

const OnboardingSettings: FC<any> = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();

  const verticals = BUSINESS_VERTICALS;
  const CUSTOM_VERTICAL_TEXT = "custom";
  const { hasPermission } = usePermissions(user);
  const resetSlideModalController = useModal();

  const updateOnboardingSettingsPermissions = hasPermission(
    "onboardingSettings:update",
  );
  const {
    slidesData,
    setSlidesData,
    activeSlideIndex,
    setSlideIndex,
    selectedVertical,
    setSelectedVertical,
    defaultSlides,
    setUnSavedChanges,
  } = useAdvanceLayout();
  const imageUrlPrefix = `${String(CDN_URL)}/assets/vertical_images`;
  const activeSlide = slidesData[activeSlideIndex];
  const toast = useToast();
  const aiGeneratorModalController = useModal();
  const uploadController = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    maxSize: MAX_IMAGE_SIZE,
  });
  const fileUploadRef = useRef<HTMLLabelElement>(null);
  const handleSelect = (value: string) => {
    if (value === CUSTOM_VERTICAL_TEXT) {
      setSelectedVertical(CUSTOM_VERTICAL_TEXT);
      return;
    }
    Object.entries(verticals).find(([k, v]) => {
      if (v === value || k === value) {
        setSelectedVertical(k);
        return [k, v];
      }
      return null;
    });
    setUnSavedChanges(true);
  };

  const getSelectedCategory = () => {
    if (store?.onboarding_config) {
      const imageUrl = store?.onboarding_config[0]?.image_url;
      if (imageUrl?.includes("/wl/") || imageUrl?.includes("/uploads/")) {
        return CUSTOM_VERTICAL_TEXT;
      } else {
        const splitText = imageUrl?.split("vertical_images/");
        const currentVertical =
          splitText?.length > 1 ? splitText[1]?.split("/") : [""];
        return currentVertical[0];
      }
    } else {
      return selectedVertical;
    }
  };
  const selectedCategory = getSelectedCategory();
  //update slides data if category changed
  useEffect(() => {
    if (selectedCategory !== selectedVertical) {
      const temp = [...slidesData];
      if (selectedVertical !== CUSTOM_VERTICAL_TEXT) {
        temp.forEach((slide, i) => {
          slide.image_url = `${imageUrlPrefix}/${selectedVertical}/${
            i + 1
          }.png`;
          slide.body = defaultSlides[i].body;
          slide.heading = defaultSlides[i].heading;
          slide.active = defaultSlides[i].active;
        });
        setSlidesData(temp);
      } else {
        temp.forEach((slide, i) => {
          const imageUrl = store?.onboarding_config?.[i]?.image_url ?? "";
          if (imageUrl.includes("/wl/") || imageUrl.includes("/uploads/")) {
            slide.image_url = imageUrl;
          } else {
            slide.image_url = "";
          }
        });
        setSlidesData(temp);
      }
    }
  }, [selectedVertical]);

  const tabsData = [
    {
      tabName: "Slide 1",
      dataCy: "onboarding_slide_1",
    },
    {
      tabName: "Slide 2",
      dataCy: "onboarding_slide_2",
    },
    {
      tabName: "Slide 3",
      dataCy: "onboarding_slide_3",
    },
  ];
  const updateSlide = (key: keyof Slide, value: string | boolean) => {
    const payload = {
      ...activeSlide,
      [key]: value,
    };
    setUnSavedChanges(true);
    setSlidesData((data) =>
      data?.map((slide, i) => {
        if (i === activeSlideIndex) {
          return payload as Slide;
        }
        return slide;
      }),
    );
  };
  const categorySelectData = [
    {
      label: "Custom",
      key: CUSTOM_VERTICAL_TEXT,
      value: CUSTOM_VERTICAL_TEXT,
    },
    ...Object.values(verticals).map((item) => ({
      label: item,
      key: item,
      value: item,
    })),
  ];
  const defaultCategory =
    selectedVertical === CUSTOM_VERTICAL_TEXT
      ? CUSTOM_VERTICAL_TEXT
      : Object.entries(verticals).find(([k]) => k === selectedVertical)?.[1];

  const resetSlides = (activeIndex: number) => {
    setSlidesData((data) =>
      data?.map((slide, i) => {
        if (i === activeSlideIndex) {
          return defaultSlides[activeIndex];
        }
        return slide;
      }),
    );
    toast.success(`Slide ${activeIndex + 1} reset successfully`);
  };
  return (
    <div className="hideScrollBar flex h-[80vh] flex-col gap-3 overflow-y-auto">
      <Title
        content="Onboarding setup"
        className={classNames("text-xl font-medium text-[#202223] leading-6")}
      />
      <Title
        content="Personalize the onboarding experience for your app."
        className={classNames("!text-sm font-normal text-[#202223] leading-6")}
      />
      <div>
        <span>Business category</span>
      </div>
      <Select
        disabled={!updateOnboardingSettingsPermissions}
        data={categorySelectData}
        onChange={(e) => {
          handleSelect(e.target.value);
        }}
        defaultSelectedKeys={[defaultCategory as string]}
        data-cy={"select_onboarding_category"}
      />
      <div className="mt-4 flex items-center justify-between border-b-1 border-[#E1E3E5]">
        <TabSwitch
          tabs={tabsData}
          activeTab={tabsData[activeSlideIndex].tabName}
          setActiveTab={(type) =>
            setSlideIndex(tabsData?.findIndex((tab) => tab.tabName === type))
          }
          fullWidth
          width={226}
          titleCenter
          customText
        />
      </div>

      <div>
        <div className="flex items-center justify-between py-6">
          <h1>Show this slide during my app&apos;s onboarding process.</h1>
          <Switch
            isReadOnly={!updateOnboardingSettingsPermissions}
            isSelected={activeSlide?.active}
            onValueChange={(value) => {
              updateSlide("active", value);
            }}
          />
        </div>
        <Divider />
        {activeSlide?.active && (
          <div className="h-full">
            <h3 className="py-4 font-medium">Background Image</h3>
            <FileUploadInput
              showChangeImage={true}
              value={activeSlide?.image_url}
              dimension={IMAGE_DIMENSIONS.ONBOARDING_CARD_DIMENSION}
              ref={fileUploadRef}
              handleChange={(imageUrl) => {
                updateSlide("image_url", imageUrl);
                uploadController.clear();
              }}
              upload={uploadController}
              type={UPLOAD_TYPES.CUSTOM_VERTICAL}
              store_id={store?.store_id}
              showCropper
            />

            <div className="pb-2 pt-6 ">
              <div className=" pb-2 pt-6 relative flex flex-col items-center gap-4 md:flex-row">
                <Input
                  id="heading"
                  type="text"
                  name="heading"
                  isDisabled={!updateOnboardingSettingsPermissions}
                  label={`Onboarding Slide ${activeSlideIndex} Title`}
                  placeholder="Order ahead"
                  value={activeSlide?.heading}
                  maxLength={headingMaxLength}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    updateSlide("heading", e.target.value);
                  }}
                  endContent={
                    <AiButton
                      onClick={() =>
                        aiGeneratorModalController.openModal("heading")
                      }
                      className="max-w-fit p-0 min-w-12 min-h-4 h-8 "
                    />
                  }
                />
              </div>
              <div className=" pt-4 relative w-full">
                <TextArea
                  id="body"
                  type="text"
                  label={`Onboarding Slide ${activeSlideIndex} Body`}
                  isDisabled={!updateOnboardingSettingsPermissions}
                  value={activeSlide?.body}
                  // inputWrapperClass="border-0"
                  placeholder="Finding your nearest location and placing an order is easier than ever."
                  maxLength={bodyMaxLength}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    updateSlide("body", e.target.value);
                  }}
                  inputWrapperClass="flex"
                  endContent={
                    <AiButton
                      title="Generate"
                      onClick={() =>
                        aiGeneratorModalController.openModal("body")
                      }
                      className="ml-3 mb-3 p-2 min-w-fit"
                    />
                  }
                />
                <AiButton
                  title="Generate"
                  onClick={() => aiGeneratorModalController.openModal("body")}
                  className="ml-3 mb-3 p-2 top-36"
                />
              </div>
            </div>

            <p
              className="mt-4 cursor-pointer text-sm font-normal leading-6 text-[#2C6ECB]"
              onClick={() => resetSlideModalController.openModal()}
              role="presentation"
            >
              Reset
            </p>
          </div>
        )}
      </div>
      <ConfirmationModal
        onClose={resetSlideModalController.closeModal}
        isOpen={resetSlideModalController.isOpen}
        onOpenChange={resetSlideModalController.onOpenChange}
        title={`Reset Slides`}
        handleSubmit={() => {
          resetSlides(activeSlideIndex);
          resetSlideModalController.closeModal();
        }}
        wrapperClass="!z-[500]"
      >
        <h1>
          Are you sure you want to return this slide to its default settings?
        </h1>
      </ConfirmationModal>
      {aiGeneratorModalController.isOpen && (
        <AiModal
          controller={aiGeneratorModalController}
          onPromptChange={(generatedText: string) => {
            updateSlide(
              `${aiGeneratorModalController.modalData as keyof Slide}`,
              generatedText,
            );
          }}
        />
      )}
    </div>
  );
};

export default OnboardingSettings;
