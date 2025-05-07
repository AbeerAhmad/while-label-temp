import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import React, { FC, useEffect } from "react";

import Spinner from "@/components/v2/Spinner";
import { unsubscribeToTopics } from "@/firebase";

import { withSessionSsr } from "../lib/withSession";
import { logout } from "../utils/auth";

const Signout: FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    void (async () => {
      await unsubscribeToTopics();
      await logout();
      queryClient.clear();
      await router.replace("/signin");
    })();
  }, [logout]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="flex flex-col items-center">
        <p>Signing out...</p>
        <Spinner loading size="lg" />
      </div>
    </div>
  );
};

export default Signout;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
