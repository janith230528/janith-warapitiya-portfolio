import Alerts from "./Alerts";
export const metadata = {
  title: "Portfolio Studio",
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return <Alerts>{children}</Alerts>;
}
