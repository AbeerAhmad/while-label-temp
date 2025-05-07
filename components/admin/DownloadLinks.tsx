import { useRouter } from "next/router";
import type { FC } from "react";
import React, { ChangeEvent, useState } from "react";

import { useAdminUpdateStore } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useToast from "@/hooks/v2/useToast";
import { clearUndefinedAndNull } from "@/utils";

import Input from "../../components/v2/Input";
import Button from "../v2/Button";

const DownloadLinks: FC<{ isAdmin?: boolean }> = ({ isAdmin = false }) => {
  const router = useRouter();

  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );
  const updateAdminStore = useAdminUpdateStore(store?.store_id ?? "");

  const [iosLink, setIOSLink] = useState(store?.download_links?.ios ?? "");
  const [androidLink, setAndroidLink] = useState(
    store?.download_links?.android ?? "",
  );
  const [loading, setLoading] = useState(false);

  const toast = useToast();

  const setLinks = () => {
    setLoading(true);
    const downloadLinks = {
      ios: iosLink,
      android: androidLink,
    };
    updateAdminStore.mutate(
      {
        download_links:
          clearUndefinedAndNull<typeof downloadLinks>(downloadLinks),
      },
      {
        onSuccess: () => {
          toast.success("Download links updated successfully.");
        },
        onSettled: () => {
          setLoading(false);
        },
      },
    );
  };

  return (
    <div>
      <div className="mb-5">
        <h3 className="mb-2 text-xl font-bold">Download Links</h3>
        <p className="text-sm">Update app store links.</p>
      </div>

      <div>
        <div className="mb-5 flex flex-col gap-3">
          <Input
            label="Apple App Store"
            placeholder="https://apps.apple.com/us/app/myAppName/Id"
            value={iosLink}
            isDisabled={!isAdmin}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setIOSLink(e.target.value);
            }}
          />
          <Input
            label="Google Play Store"
            placeholder="https://play.google.com/store/apps/details?id=MyAppBundleId"
            isDisabled={!isAdmin}
            value={androidLink}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setAndroidLink(e.target.value);
            }}
          />
        </div>

        {isAdmin && (
          <Button onClick={setLinks} isDisabled={loading} isLoading={loading}>
            Save
          </Button>
        )}
      </div>
    </div>
  );
};

export default DownloadLinks;
