import { withSessionSsr } from "../../lib/withSession";

const Setting = (): null => {
  return null;
};
export default Setting;

export const getServerSideProps = withSessionSsr(() => {
  return {
    redirect: {
      destination: "/dashboard/settings/store-details",
      permanent: false,
    },
  };
});
