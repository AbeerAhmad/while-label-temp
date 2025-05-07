import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useState } from "react";

import DeployStoreApp from "@/components/admin/DeployStoreApp";
import Button from "@/components/v2/Button";
import { versionRegex } from "@/config/constants";
import { useDeployStoreApp } from "@/hooks/mutations/admin/store/useAdminStoreMutation";
import useGetAdminStore from "@/hooks/queries/admin/store/useGetAdminStore";
import useToast from "@/hooks/v2/useToast";

import { withSessionSsr } from "../../lib/withSession";
import { PageLayout } from "../../types";
import AdminSettingsLayout from "../layouts/admin/AdminStoreSettingsLayout";

const DeployApp: FC<any> & PageLayout = () => {
  const [version, setVersion] = useState<string>();
  const [platform, setPlatform] = useState<string>();
  const toast = useToast();
  const router = useRouter();
  const deployAppRequest = useDeployStoreApp<{
    platform: string;
    version?: string;
    vertical: string;
  }>(String(router.query.store_id));
  const { data: store } = useGetAdminStore(
    (router.query.store_id as string) ?? "",
  );

  return (
    <div>
      <div className="mb-5">
        <h3 className="mb-2 text-xl font-bold">Deploy app</h3>
      </div>
      <DeployStoreApp
        deploymentMode="single"
        setPlatform={setPlatform}
        setVersion={setVersion}
      />
      <div className="mt-5">
        <Button
          isLoading={deployAppRequest.isPending}
          onClick={async () => {
            if (
              version &&
              version !== "latest" &&
              !versionRegex.test(version)
            ) {
              return toast.error(
                "Invalid version format. Use latest if unsure of what version to pass.",
              );
            }

            if (!platform) {
              return toast.error("No platform selected.");
            }

            deployAppRequest.mutate(
              { platform, version, vertical: String(store?.vertical) },
              {
                onSuccess: () => {
                  toast.success("App deployment triggered successfully.");
                },
              },
            );
          }}
        >
          Deploy
        </Button>
      </div>
    </div>
  );
};

DeployApp.PageLayout = AdminSettingsLayout;

export default DeployApp;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
