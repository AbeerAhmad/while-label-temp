import { useRouter } from "next/router";
import type { FC } from "react";
import React, { ChangeEvent, useEffect, useState } from "react";
import * as Yup from "yup";

import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useToast from "@/hooks/v2/useToast";

import serverApi from "../../lib/apiInstances/serverApi";
import { getErrorMessage } from "../../utils";
import { decodeBase64, encodeBase64 } from "../../utils/base64";
import { gcpCredentialsSchema, storeFirebaseSchema } from "../../validations";
import InfoBanner from "../InfoBanner";
import Button from "../v2/Button";
import Input from "../v2/Input";
import Switch from "../v2/Switch";
import TextArea from "../v2/TextArea";

type FirebaseConfigType = {
  credentials: string;
  ios_app_id: string;
  android_app_id: string;
  firebase_project_id: string;
  active: boolean;
};

const Firebase: FC = () => {
  const router = useRouter();

  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  const [editToggle, setEditToggle] = useState(false);
  const [firebaseConfig, setFirebaseConfig] = useState<FirebaseConfigType>({
    credentials: "",
    android_app_id: "",
    ios_app_id: "",
    firebase_project_id: "",
    active: false,
  });

  const toast = useToast();

  const [loading, setLoading] = useState(false);

  const setFirebaseConfigurations = async () => {
    try {
      const { android_app_id, ios_app_id, credentials, firebase_project_id } =
        firebaseConfig;

      if (
        !credentials ||
        !firebase_project_id ||
        (!android_app_id && !ios_app_id)
      ) {
        toast.info(
          "Please specify the firebase configurations with at-least one app Id",
        );
        return;
      }

      setLoading(true);

      try {
        await gcpCredentialsSchema.validate(JSON.parse(credentials));
      } catch (parseError) {
        if (parseError instanceof Yup.ValidationError) {
          toast.error(parseError.errors[0]);
        } else {
          toast.error("Invalid JSON format");
        }
        setLoading(false);
        return;
      }

      const payload = {
        ...firebaseConfig,
        credentials: encodeBase64(credentials),
      };

      await storeFirebaseSchema.validate(payload);
      await serverApi.put(`/admin/stores/${String(store?.store_id)}/firebase`, {
        payload,
      });
      toast.success("Firebase configurations updated successfully");
    } catch (error) {
      if (error instanceof Yup.ValidationError) {
        toast.error(error.errors[0]);
      } else {
        toast.error(getErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  };

  const getFirebaseConfig = async () => {
    if (store) {
      try {
        const { data } = await serverApi.get(
          `/admin/stores/${String(store?.store_id)}/firebase`,
        );

        if (data?.firebase) {
          const {
            android_app_id,
            credentials,
            ios_app_id,
            active,
            firebase_project_id,
          } = data.firebase;

          setFirebaseConfig({
            android_app_id: android_app_id,
            credentials: decodeBase64(credentials as string),
            ios_app_id: ios_app_id,
            active: active,
            firebase_project_id: firebase_project_id,
          });
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    }
  };
  const handleInputChange =
    (field: keyof FirebaseConfigType) => (e: ChangeEvent<HTMLInputElement>) => {
      setFirebaseConfig((prevState) => ({
        ...prevState,
        [field]: field.includes("_id")
          ? e.target.value.replaceAll(/\s+/g, "")
          : e.target.value,
      }));
    };

  useEffect(() => {
    if (store) {
      void getFirebaseConfig();
    }
  }, []);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xl font-bold">Firebase Notifications Setup</h3>
        <InfoBanner
          className="text-sm"
          message="Toggle the edit switch to make changes."
        />
      </div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm">
          Update your firebase configuration for notifications.
        </p>
        <div className="flex items-center gap-1">
          <span className="font-semibold">Edit</span>
          <Switch
            name="edit_fields"
            isSelected={editToggle}
            onValueChange={(value) => {
              setEditToggle(value);
            }}
          />
        </div>
      </div>

      <div>
        <div className="mb-5 flex flex-col gap-3">
          <TextArea
            minRows={8}
            placeholder={"GCP service account credentials"}
            label="GCP credentials (JSON)"
            value={firebaseConfig.credentials}
            onChange={handleInputChange("credentials")}
            isDisabled={!editToggle}
          />
          <div className="flex w-full flex-col gap-2">
            <Input
              label="Firebase IOS App Id"
              value={firebaseConfig.ios_app_id}
              placeholder="e.g. 1:111111111111:ios:1ab1a11b1ee11h1h1ddd11"
              onChange={handleInputChange("ios_app_id")}
              isDisabled={!editToggle}
            />
            <Input
              label="Firebase Android App Id"
              placeholder="e.g. 1:111111111111:android:1ab1a11b1ee11h1h1ddd11"
              value={firebaseConfig.android_app_id}
              onChange={handleInputChange("android_app_id")}
              isDisabled={!editToggle}
            />
          </div>
          <div className="flex w-full items-center gap-10">
            <div className="flex-1">
              <Input
                placeholder="e.g. perdiem-app"
                label="Firebase Project Id"
                value={firebaseConfig.firebase_project_id}
                onChange={handleInputChange("firebase_project_id")}
                isDisabled={!editToggle}
              />
            </div>
            <div className="mt-4 flex items-center justify-center gap-2">
              <span className="font-semibold">Active</span>
              <div>
                <Switch
                  name="activate_firebase"
                  isSelected={firebaseConfig.active}
                  onValueChange={(value) => {
                    setFirebaseConfig((prevState) => ({
                      ...prevState,
                      active: value,
                    }));
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {
          <Button
            onClick={setFirebaseConfigurations}
            isDisabled={loading || !editToggle}
            isLoading={loading}
          >
            Save
          </Button>
        }
      </div>
    </div>
  );
};

export default Firebase;
