"use client";

import { useState } from "react";
import { Icon } from "@/components/common/icon";
import { PasswordChangeModal } from "@/components/settings/password-change-modal";
import { signOut } from "@/lib/actions/auth";

export function SettingsActions() {
  const [passwordOpen, setPasswordOpen] = useState(false);

  return (
    <>
      <section className="rounded-xl border bg-card p-6">
        <h2 className="text-[15px] font-semibold text-foreground">계정</h2>
        <ul className="mt-2">
          <li>
            <button
              type="button"
              onClick={() => setPasswordOpen(true)}
              className="flex w-full cursor-pointer items-center justify-between border-b border-line-soft py-4 text-left"
            >
              <span className="text-[14px] font-medium text-gray-700">
                비밀번호 변경
              </span>
              <Icon name="chevron_right" size={18} color="var(--gray-400)" />
            </button>
          </li>
          <li>
            <form action={signOut}>
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
              >
                <span className="text-[14px] font-medium text-expense">
                  로그아웃
                </span>
                <Icon name="logout" size={18} color="var(--expense)" />
              </button>
            </form>
          </li>
        </ul>
      </section>

      <PasswordChangeModal
        key={passwordOpen ? "open" : "closed"}
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
      />
    </>
  );
}
