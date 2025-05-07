import { Draggable } from "@hello-pangea/dnd";
import React, { FC, useEffect, useState } from "react";
import { AiFillInstagram } from "react-icons/ai";
import { FaFacebookSquare } from "react-icons/fa";
import { FaGlobe, FaYoutube } from "react-icons/fa6";

import { ModalHook } from "@/types/UseModal";
type Props = {
  index: number;
  label: string;
  socialLinksLength: number;
  onClose: () => void;
  modalController?: ModalHook;
  selectedComponent?: { type: string; index: number };
  setSelectedComponent: () => void;
};
const getSocialImg = (type: string) => {
  switch (type) {
    case "Website":
      return <FaGlobe size={20} color="#292D32" />;
    case "Facebook":
      return <FaFacebookSquare size={20} color="#292D32" />;
    case "Instagram":
      return <AiFillInstagram size={20} color="#292D32" />;
    case "X":
      return (
        <div className="flex gap-2">
          <img src="/svg/x-icon.svg" alt="x icon" />
        </div>
      );
    case "YouTube":
      return <FaYoutube size={20} color="#292D32" />;
    default:
      return "";
  }
};
const SocialLink: FC<Props> = ({
  index,
  label,
  onClose,
  socialLinksLength,
  modalController,
  selectedComponent,
  setSelectedComponent,
}) => {
  const [selected, setSelected] = useState(false);
  useEffect(() => {
    if (selectedComponent) {
      setSelected(
        selectedComponent.type === "social_links" &&
          selectedComponent.index === index,
      );
    }
  }, [selectedComponent]);
  return (
    <div>
      <div className="hidden md:inline-block">
        <Draggable
          key={index.toString()}
          draggableId={`draggable-social-link-${index}`}
          index={index}
        >
          {(draggableProvided) => (
            <div
              className={`flex items-center gap-2 border-[#9CA0A8] ${
                index + 1 < socialLinksLength ? "border-r" : ""
              } ${index > 0 ? "pl-[18px] md:pl-5" : ""} pr-[18px] md:pr-5`}
              ref={draggableProvided.innerRef}
              {...draggableProvided.draggableProps}
              {...draggableProvided.dragHandleProps}
            >
              <div
                role="presentation"
                onClick={() => modalController?.openModal({ index })}
              >
                <span className="cursor-pointer text-center text-[#6D7175]">
                  {getSocialImg(label)}
                </span>
              </div>

              <div
                role="presentation"
                className="hidden size-[20px] cursor-pointer rounded-full bg-white p-[4.545px] md:inline-block"
                onClick={onClose}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <path
                    d="M7.67656 1.22717H3.86747C2.21293 1.22717 1.22656 2.21354 1.22656 3.86808V7.67263C1.22656 9.33172 2.21293 10.3181 3.86747 10.3181H7.67202C9.32656 10.3181 10.3129 9.33172 10.3129 7.67717V3.86808C10.3175 2.21354 9.33111 1.22717 7.67656 1.22717ZM7.29929 6.81808C7.43111 6.9499 7.43111 7.16808 7.29929 7.2999C7.23111 7.36808 7.14474 7.3999 7.05838 7.3999C6.97202 7.3999 6.88565 7.36808 6.81747 7.2999L5.77202 6.25445L4.72656 7.2999C4.65838 7.36808 4.57202 7.3999 4.48565 7.3999C4.39929 7.3999 4.31293 7.36808 4.24474 7.2999C4.11293 7.16808 4.11293 6.9499 4.24474 6.81808L5.2902 5.77263L4.24474 4.72717C4.11293 4.59535 4.11293 4.37717 4.24474 4.24535C4.37656 4.11354 4.59474 4.11354 4.72656 4.24535L5.77202 5.29081L6.81747 4.24535C6.94929 4.11354 7.16747 4.11354 7.29929 4.24535C7.43111 4.37717 7.43111 4.59535 7.29929 4.72717L6.25384 5.77263L7.29929 6.81808Z"
                    fill="#292D32"
                  />
                </svg>
              </div>
            </div>
          )}
        </Draggable>
      </div>

      <div
        className={`inline-block md:hidden ${
          selected ? "border border-blue-500" : ""
        }`}
        role="presentation"
        onClick={setSelectedComponent}
      >
        <div
          className={`flex items-center gap-2 border-[#9CA0A8] ${
            index + 1 < socialLinksLength ? "border-r" : ""
          } ${index > 0 ? "pl-[18px] md:pl-5" : ""} pr-[18px] md:pr-5`}
        >
          <div role="presentation" onClick={() => null}>
            <span className="cursor-pointer text-center text-[#6D7175]">
              {label}
            </span>
          </div>

          <div
            role="presentation"
            className="hidden size-[20px] cursor-pointer rounded-full bg-white p-[4.545px] md:inline-block"
            onClick={onClose}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M7.67656 1.22717H3.86747C2.21293 1.22717 1.22656 2.21354 1.22656 3.86808V7.67263C1.22656 9.33172 2.21293 10.3181 3.86747 10.3181H7.67202C9.32656 10.3181 10.3129 9.33172 10.3129 7.67717V3.86808C10.3175 2.21354 9.33111 1.22717 7.67656 1.22717ZM7.29929 6.81808C7.43111 6.9499 7.43111 7.16808 7.29929 7.2999C7.23111 7.36808 7.14474 7.3999 7.05838 7.3999C6.97202 7.3999 6.88565 7.36808 6.81747 7.2999L5.77202 6.25445L4.72656 7.2999C4.65838 7.36808 4.57202 7.3999 4.48565 7.3999C4.39929 7.3999 4.31293 7.36808 4.24474 7.2999C4.11293 7.16808 4.11293 6.9499 4.24474 6.81808L5.2902 5.77263L4.24474 4.72717C4.11293 4.59535 4.11293 4.37717 4.24474 4.24535C4.37656 4.11354 4.59474 4.11354 4.72656 4.24535L5.77202 5.29081L6.81747 4.24535C6.94929 4.11354 7.16747 4.11354 7.29929 4.24535C7.43111 4.37717 7.43111 4.59535 7.29929 4.72717L6.25384 5.77263L7.29929 6.81808Z"
                fill="#292D32"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialLink;
