// A step in a flow, not a landing page: keep it out of search results.
export const metadata = { title: "Pick Your Session Time | Reliefy", robots: { index: false, follow: false } };

export default function Layout({ children }) {
  return children;
}
