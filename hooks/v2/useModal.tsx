import { useDisclosure } from "@nextui-org/react";
import { useState } from "react";

import { ModalHook } from "../../types/UseModal";

function useModal<T = any>(initialData?: T): ModalHook<T> {
  const { isOpen, onOpen, onClose, onOpenChange, isControlled } =
    useDisclosure();
  const [modalData, setModalData] = useState<T>(initialData as T);

  const openModal = (data?: T) => {
    setModalData(data as T);
    onOpen();
  };

  const closeModal = () => {
    setModalData(initialData as T);
    onClose();
  };

  return {
    isOpen,
    openModal,
    closeModal,
    modalData,
    onOpenChange,
    isControlled,
  };
}

export default useModal;
