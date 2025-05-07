import { Spacer } from "@nextui-org/react";
import { useRouter } from "next/router";
import React, { FC, useEffect, useRef, useState } from "react";

import Button from "@/components/v2/Button";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";

import sessionConfig from "../../../config/session";
import usePermissions from "../../../hooks/v2/usePermissions";
import { PageLayout, User } from "../../../types";
import { getFromLocalStorage } from "../../../utils";
import EmailSettingsForm from "./EmailSettingsForm";
import OutGoingEmailSettingsForm from "./OutGoingEmailSettingsForm";

const initialData = {
  email: "",
  active: false,
};
const multiEmailInitialData = {
  emails: [
    {
      email: "",
      pickup: true,
      delivery: true,
    },
  ],
  active: false,
};
const Emails: FC & PageLayout = () => {
  const { data: store } = useGetActiveStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const router = useRouter();
  const monthlyReportRef = useRef<HTMLDivElement>();

  const [monthlyReportEmail, setMonthlyReportEmail] = useState(initialData);
  const [bccOutgoingEmail, setBccOutgoingEmail] = useState(initialData);
  const [notificationEmails, setNotificationEmails] = useState(
    multiEmailInitialData,
  );
  const [contactSupportEmail, setContactSupportEmail] = useState(initialData);
  const [reviewRankingEmail, setReviewRankingEmail] = useState(initialData);

  const { hasPermission } = usePermissions(user);

  const updateEmailSettingsPermissions = hasPermission("emailSettings:update");

  useEffect(() => {
    if (router.query.scroll_to === "monthly_report") {
      monthlyReportRef?.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
    if (store) {
      const contactEmails = store.contact_emails;
      setBccOutgoingEmail({
        email: contactEmails?.bcc_outgoing_email ?? "",
        active: store.features_flag?.bcc_outgoing_emails ?? false,
      });
      setNotificationEmails({
        emails:
          contactEmails?.notification_emails ?? multiEmailInitialData.emails,
        active: !!store.features_flag?.notification_emails,
      });
      setContactSupportEmail({
        email: contactEmails?.contact_support_email ?? "",
        active: store.features_flag?.customer_support_emailing ?? false,
      });
      setMonthlyReportEmail({
        email: contactEmails?.monthly_report_email ?? "",
        active: store.features_flag?.monthly_report_email ?? false,
      });
      setReviewRankingEmail({
        email: contactEmails?.review_ranking_email ?? "",
        active: store.features_flag?.bad_review_alert ?? false,
      });
    }
  }, [store]);

  return (
    <div className="p-4">
      <div className="flex justify-between pb-4">
        <h3 className="text-xl font-semibold">Emails</h3>
        <Button
          onClick={() => router.push("/dashboard/email-template-builder")}
        >
          Email Template Builder
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        <OutGoingEmailSettingsForm
          types={[
            {
              type: "bcc_outgoing_email",
              feature_flag: "bcc_outgoing_emails",
              label:
                "I want to be blind-copied on all outgoing emails to customers",
            },
            {
              type: "notification_emails",
              feature_flag: "notification_emails",
              label: "Send order receipts to additional emails",
              multiple: true,
            },
          ]}
          formTitle="Outgoing emails"
          hasPermission={updateEmailSettingsPermissions}
          initialValues={{
            bcc_outgoing_email: bccOutgoingEmail,
            notification_emails: notificationEmails,
          }}
        />
        <EmailSettingsForm
          type="review_ranking_email"
          feature_flag="bad_review_alert"
          formTitle="Review ranking"
          key={"review_ranking_email"}
          label="Receive review ranking emails"
          hasPermission={updateEmailSettingsPermissions}
          initialValues={reviewRankingEmail}
          confirmMessage={
            "Are you sure you want to disable receive review ranking emails?"
          }
        />
        <EmailSettingsForm
          type="contact_support_email"
          feature_flag="customer_support_emailing"
          formTitle="Contact form"
          key={"contact_support_email"}
          label="Display contact form on mobile app"
          inputDescription="All messages will be sent to this email address"
          hasPermission={updateEmailSettingsPermissions}
          initialValues={contactSupportEmail}
          confirmMessage="Are you sure you want to disable contact form from displaying on your mobile app?"
        />
        <div ref={monthlyReportRef as React.LegacyRef<HTMLDivElement>}>
          <EmailSettingsForm
            type="monthly_report_email"
            feature_flag="monthly_report_email"
            formTitle="Monthly report email"
            key={"monthly_report_email"}
            label={"Send a report email to me every month"}
            hasPermission={updateEmailSettingsPermissions}
            initialValues={monthlyReportEmail}
            confirmMessage={
              "Are you sure you want to disable getting monthly report emails?"
            }
          />
        </div>
        <Spacer y={14} />
      </div>
    </div>
  );
};

export default Emails;
