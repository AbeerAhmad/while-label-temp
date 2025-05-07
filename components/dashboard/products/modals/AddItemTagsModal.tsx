import React, { FC } from "react";
import { TagSelected } from "react-tag-autocomplete";

import AutoCompleteTagInput from "@/components/v2/AutoCompleteTagInput";
import ConfirmationModal from "@/components/v2/ConfirmationModal";
import { Product } from "@/types";
import { ModalHook } from "@/types/UseModal";

import ModalTitle from "../ModalTitle";

type Props = {
  modalController: ModalHook<{ product: Product }>;
  addItemTagsHandler: () => void;
  loading: boolean;
  setTags: React.Dispatch<React.SetStateAction<TagSelected[]>>;
  tags: TagSelected[];
  tagsSuggestions: string[] | undefined;
};

const AddItemTagsModal: FC<Props> = ({
  modalController,
  loading,
  addItemTagsHandler,
  setTags,
  tags,
  tagsSuggestions,
}) => {
  return (
    <ConfirmationModal
      isOpen={modalController?.isOpen}
      onClose={modalController?.closeModal}
      size="3xl"
      placement="top"
      onOpenChange={modalController.onOpenChange}
      customTitle={
        <ModalTitle
          product={modalController?.modalData?.product}
          title={"Add product tags"}
        />
      }
      successButtonLoader={loading}
      closeButtonLabel="Cancel"
      handleSubmit={addItemTagsHandler}
      successButtonLabel={"Save"}
    >
      <div className="my-4 flex flex-col gap-1">
        <p className="text-[#202223]">Product tags </p>
        <AutoCompleteTagInput
          selected={tags}
          setSelected={setTags}
          suggestions={
            tagsSuggestions?.map((item) => ({
              label: item,
              value: item,
            })) || []
          }
        />
        <p className="text-[#6D7175]">
          Each tag should be separated with commas{" "}
        </p>
      </div>
    </ConfirmationModal>
  );
};

export default AddItemTagsModal;
