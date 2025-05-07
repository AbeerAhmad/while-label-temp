import React, { FC } from "react";
import { FaEdit } from "react-icons/fa";
import { HiTrash } from "react-icons/hi2";

import { SocialLinksTypes } from "@/types";
import { ModalHook } from "@/types/UseModal";

type Props = {
  customTexts: string[];
  socialLinks: {
    type: SocialLinksTypes;
    url: string;
  }[];
  appStoreButtons: string[];
  setCustomTexts: React.Dispatch<React.SetStateAction<string[]>>;
  setAppStoreButtons: React.Dispatch<React.SetStateAction<string[]>>;
  setSocialLinks: React.Dispatch<
    React.SetStateAction<
      {
        type: SocialLinksTypes;
        url: string;
      }[]
    >
  >;
  index: number;
  type: string;
  setSelectedComponent: React.Dispatch<
    React.SetStateAction<
      | {
          type: string;
          index: number;
        }
      | undefined
    >
  >;
  customTextsModalController: ModalHook;
  socialLinksModalController: ModalHook;
};

const MobileNavPane: FC<Props> = ({
  setCustomTexts,
  setAppStoreButtons,
  setSocialLinks,
  setSelectedComponent,
  customTexts,
  socialLinks,
  appStoreButtons,
  index,
  type,
  customTextsModalController,
  socialLinksModalController,
}) => {
  // fwd => forward
  // bwd => backward
  const mobileNavigationPaneHandler = (
    direction: "fwd" | "bwd",
    index: number,
    type: string,
  ) => {
    if (direction === "bwd" && index === 0) return;
    const destinationIndex = direction === "fwd" ? index + 1 : index - 1;
    switch (type) {
      case "custom_texts":
        setCustomTexts((prev) => {
          const temp = [...prev];
          if (index === customTexts.length - 1) return prev;
          temp.splice(Number(index), 1);
          temp.splice(destinationIndex, 0, customTexts[index]);
          prev = temp;
          return prev;
        });
        break;
      case "social_links":
        setSocialLinks((prev) => {
          const temp = [...prev];
          if (index === socialLinks.length - 1) return prev;
          temp.splice(Number(index), 1);
          temp.splice(destinationIndex, 0, socialLinks[index]);
          prev = temp;
          return prev;
        });
        break;
      case "app_store_buttons":
        setAppStoreButtons((prev) => {
          const temp = [...prev];
          if (index === appStoreButtons.length - 1) return prev;
          temp.splice(Number(index), 1);
          temp.splice(destinationIndex, 0, appStoreButtons[index]);
          prev = temp;
          return prev;
        });
        break;
      default:
        break;
    }
    setSelectedComponent({ type, index: destinationIndex });
  };

  const getNavigatorActionText = () => {
    switch (type) {
      case "custom_texts":
        return { left_button: "up", right_button: "down" };
      case "social_links":
      case "app_store_buttons":
        return { left_button: "left", right_button: "right" };
      default:
        return { left_button: "up", right_button: "down" };
    }
  };

  const setEditState = () => {
    switch (type) {
      case "custom_texts":
        customTextsModalController.openModal({ index });
        break;
      case "social_links":
        socialLinksModalController.openModal({ index });
        break;
      case "app_store_buttons":
        break;
      default:
        break;
    }
  };

  const deleteItem = () => {
    switch (type) {
      case "custom_texts":
        setCustomTexts((prev) => {
          const temp = [...prev];
          temp.splice(index, 1);
          prev = temp;
          return prev;
        });
        setSelectedComponent(undefined);
        break;
      case "social_links":
        setSocialLinks((prev) => {
          const temp = [...prev];
          temp.splice(index, 1);
          prev = temp;
          return prev;
        });
        setSelectedComponent(undefined);
        break;
      case "app_store_buttons":
        setAppStoreButtons(appStoreButtons.filter((_, idx) => idx !== index));
        setSelectedComponent(undefined);
        break;
      default:
        break;
    }
  };

  return (
    <div className="sticky bottom-0 col-span-10 flex items-center justify-between bg-white px-5 py-4 shadow-sm md:hidden">
      <div className="flex gap-2">
        <div
          className="rounded border border-[#BABFC3] px-2 py-3"
          role="presentation"
          onClick={() => mobileNavigationPaneHandler("bwd", index, type)}
        >
          <span>Move {getNavigatorActionText()?.left_button}</span>
        </div>
        <div
          className="rounded border border-[#BABFC3] px-2 py-3"
          role="presentation"
          onClick={() => mobileNavigationPaneHandler("fwd", index, type)}
        >
          <span>Move {getNavigatorActionText()?.right_button}</span>
        </div>
      </div>

      <div>
        <FaEdit color="#5C5F62" size={24} onClick={setEditState} />
      </div>
      <div>
        <HiTrash color="#5C5F62" size={24} onClick={deleteItem} />
      </div>
    </div>
  );
};

export default MobileNavPane;
