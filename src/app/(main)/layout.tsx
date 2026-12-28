import type { ReactNode } from "react";
import { Sidebar } from "@/components/common/sidebar";

export default function MainLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1 px-8 pt-8 pb-10">
        <div className="mx-auto max-w-270">{children}</div>
      </main>
    </div>
  );
}
