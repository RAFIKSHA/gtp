import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Bookmarks",
  description:
    "Review bookmarked GATE PYQs and practice questions saved during your preparation sessions.",
};

export default function BookmarksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
