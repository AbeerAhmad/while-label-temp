import { withSessionSsr } from "../../../lib/withSession";

const Setting = () => null;

export default Setting;

export const getServerSideProps = withSessionSsr(() => {
  return {
    redirect: {
      destination: "/admin/setting/security",
      permanent: false,
    },
  };
});
