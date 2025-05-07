import sessionConfig from "../config/session";
import { withSessionSsr } from "../lib/withSession";

export const getServerSideProps = withSessionSsr(({ req }) => {
  const isLoggedIn = req.session[sessionConfig.isLoggedIn];
  if (isLoggedIn) {
    return {
      redirect: {
        destination: "/dashboard",
        permanent: false,
      },
    };
  }

  return {
    redirect: {
      destination: "/signup",
      permanent: false,
    },
  };
});

export default function Home() {
  return null;
}
