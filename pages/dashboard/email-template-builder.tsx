import dynamic from "next/dynamic";
import React, { FC } from "react";

import { withSessionSsr } from "@/lib/withSession";

const EmailTemplateBuilderComponent = dynamic(
  () =>
    import(
      "../../components/dashboard/Emails/emailTemplateBuilder/EmailFooterBuilder"
    ),
);

const EmailTemplateBuilder: FC = () => <EmailTemplateBuilderComponent />;

export default EmailTemplateBuilder;

export const getServerSideProps = withSessionSsr(() => {
  return {
    props: {},
  };
});
