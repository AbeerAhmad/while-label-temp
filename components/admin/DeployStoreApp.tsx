import React, { useEffect, useState } from "react";
import { BsFillInfoCircleFill } from "react-icons/bs";

import { versionRegex } from "@/config/constants";
import { SelectionModeType } from "@/types";

import Input from "../v2/Input";
import Select from "../v2/Select";

interface Props {
  deploymentMode: SelectionModeType;
  setVersion: React.Dispatch<React.SetStateAction<string | undefined>>;
  setPlatform: React.Dispatch<React.SetStateAction<string | undefined>>;
}

export default function DeployStoreApp({
  deploymentMode,
  setVersion,
  setPlatform,
}: Props) {
  const platforms = [
    { key: "all", value: "all", label: "Android & iOS" },
    { key: "ios", value: "ios", label: "iOS" },
    { key: "android", value: "android", label: "Android " },
  ];

  const version = [
    { key: "latest", value: "latest", label: "Latest" },
    ...(deploymentMode === "single"
      ? [{ key: "custom", value: "custom", label: "Custom" }]
      : []),
  ];
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [selectedVersion, setSelectedVersion] = useState<string>("latest");
  const [customVersion, setCustomVersion] = useState<string>("");

  useEffect(() => {
    setPlatform(selectedPlatform);
    setVersion(customVersion.length > 0 ? customVersion : undefined);
  }, [selectedPlatform, customVersion]);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-col gap-3">
        <Select
          label="Version"
          labelPlacement="outside"
          data={version}
          onChange={(e) => {
            void setSelectedVersion(e.target.value);
          }}
          selectedKeys={[selectedVersion]}
          isDisabled={deploymentMode === "multiple"}
          classNames={{
            helperWrapper: "w-full border-none",
          }}
        />
        {deploymentMode === "multiple" && (
          <div className="flex gap-2">
            <BsFillInfoCircleFill color="#8f8f8f" />
            <span className="text-xs text-pd-gray-500">
              Only the latest app version is available for bulk deployment.
            </span>
          </div>
        )}

        {selectedVersion === "custom" && (
          <Input
            placeholder="0.0.0"
            label="Version"
            labelPlacement="outside"
            value={customVersion}
            isInvalid={
              customVersion.length > 0 && !versionRegex.test(customVersion)
            }
            errorMessage={"Invalid version format"}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setCustomVersion(e.target.value);
            }}
          />
        )}

        <Select
          label="Platform"
          labelPlacement="outside"
          data={platforms}
          onChange={(e) => {
            void setSelectedPlatform(e.target.value);
          }}
          selectedKeys={[selectedPlatform]}
        />
      </div>
    </div>
  );
}
