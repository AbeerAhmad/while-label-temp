import sessionConfig from "../config/session";
import { withSessionSsr } from "../lib/withSession";

const Admin = (): null => {
  return null;
};

export default Admin;

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  const isAdmin = req.session[sessionConfig.isAdmin];

  if (isLoggedIn && !isAdmin) {
    req.session.destroy();
    return {
      redirect: {
        destination: "/admin/signin",
        permanent: false,
      },
    };
  }

  if (!isLoggedIn || !isAdmin) {
    return {
      redirect: {
        destination: "/admin/signin",
        permanent: false,
      },
    };
  }

  return {
    redirect: {
      destination: "/admin/stores",
      permanent: false,
    },
  };
});
