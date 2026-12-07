// A signed-in step, not a landing page: keep it out of search results.
export const metadata = { title: "Switch Therapist | Reliefy", robots: { index: false, follow: false } };

export default function Layout({ children }) {
  return children;
}
