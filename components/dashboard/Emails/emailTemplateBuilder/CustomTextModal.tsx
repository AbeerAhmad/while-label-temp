import "react-quill/dist/quill.snow.css";

import dynamic from "next/dynamic";
import React, { FC, useEffect, useState } from "react";

import Modal from "@/components/v2/Modal";
import { ModalHook } from "@/types/UseModal";

type Props = {
  setCustomTexts: React.Dispatch<React.SetStateAction<string[]>>;
  customTexts: string[];
  modalController: ModalHook;
};

const ClientQuill = dynamic(() => import("react-quill"), { ssr: false });

const ReactQuill: FC<{
  content: string;
  setContent: React.Dispatch<React.SetStateAction<string>>;
}> = ({ content, setContent }) => (
  <ClientQuill
    theme="snow"
    value={content}
    onChange={(val, delta, source, editor) => {
      setContent(editor.getHTML());
    }}
    className="h-[256px]"
    placeholder="Enter custom text here..."
    style={{ marginBottom: "16px", position: "relative" }}
  />
);

const CustomTextsModal: FC<Props> = ({
  setCustomTexts,
  customTexts,
  modalController,
}) => {
  const [content, setContent] = useState("");
  useEffect(() => {
    if (modalController.isOpen && modalController.modalData?.index > -1) {
      setContent(customTexts[modalController.modalData?.index] ?? "");
    }
  }, []);

  return (
    <Modal
      onOpen={modalController.openModal}
      isOpen={modalController.isOpen}
      onOpenChange={modalController.onOpenChange}
      onClose={modalController.closeModal}
      showOpenButton={false}
      handleSubmit={() => {
        const textIndex = modalController.modalData?.index;
        if (textIndex >= 0) {
          const newArray = [...customTexts];
          newArray[textIndex] = content;
          setCustomTexts(newArray);
        } else {
          setCustomTexts([...customTexts, content]);
        }
        modalController.closeModal();
      }}
      placement="top"
      size="4xl"
      title="Custom footer text"
    >
      <div className="mb-5">
        <div className="relative h-[300px]">
          <ReactQuill content={content} setContent={setContent} />
        </div>
      </div>
    </Modal>
  );
};

export default CustomTextsModal;
