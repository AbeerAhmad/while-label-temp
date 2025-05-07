import { withSessionSsr } from "../../lib/withSession";

const Marketing = (): null => {
  return null;
};
export default Marketing;

export const getServerSideProps = withSessionSsr(() => {
  return {
    redirect: {
      destination: "/dashboard/marketing/push-notifications",
      permanent: false,
    },
  };
});
