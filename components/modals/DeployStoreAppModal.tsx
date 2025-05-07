import React, { useState } from "react";

import { useDeployMultipleStoreApp } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useToast from "@/hooks/v2/useToast";
import { SelectionModeType } from "@/types";

import { ModalHook } from "../../types/UseModal";
import DeployStoreApp from "../admin/DeployStoreApp";
import Button from "../v2/Button";
import Modal from "../v2/Modal";

interface Props {
  controller: ModalHook;
  description?: string;
  deploymentMode: SelectionModeType;
  storeIds?: Array<string>;
  deployAll: boolean;
  vertical: string;
}
export default function DeployStoreAppModal({
  controller,
  deploymentMode,
  storeIds = [],
  description,
  deployAll,
  vertical,
}: Props) {
  const [, setVersion] = useState<string>();
  const [platform, setPlatform] = useState<string>();
  const deployApps = useDeployMultipleStoreApp();
  const toast = useToast();

  return (
    <Modal
      wrapperClass="!w-full"
      showOpenButton={false}
      className="!w-full"
      backdropClass="!h-full !w-full"
      size="xl"
      placement="center"
      isOpen={controller.isOpen}
      onOpenChange={controller.onOpenChange}
      onClose={controller.closeModal}
      showModalFooter={false}
      showDivider={false}
      title={
        <div className="flex flex-col gap-2">
          <p>Deploy apps</p>
          <p className="text-xs font-normal text-pd-gray-600">{description}</p>
        </div>
      }
    >
      <div className="flex w-full flex-col items-center gap-4">
        <DeployStoreApp
          deploymentMode={deploymentMode}
          setPlatform={setPlatform}
          setVersion={setVersion}
        />
        <div className="flex gap-2">
          <Button
            onClick={controller.closeModal}
            variant="faded"
            className="text-pd-gray-700"
          >
            Cancel
          </Button>
          <Button
            isLoading={deployApps.isPending}
            onClick={async () => {
              if (!storeIds.length) {
                return toast.error("Please select at least one store.");
              }

              deployApps.mutate(
                {
                  platform,
                  store_ids: storeIds,
                  deploy_all: deployAll,
                  vertical,
                },
                {
                  onSuccess: () => {
                    toast.success("Deployments successfully triggered.");
                    controller.closeModal();
                  },
                },
              );
            }}
          >
            Deploy
          </Button>
        </div>
      </div>
    </Modal>
  );
}
