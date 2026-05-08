"use client";

import Link from "next/link";
import { Bell } from "lucide-react";

interface Props {
  count: number;
}

export default function NotificationBell({ count }: Props) {
  return (
    <Link href="/notifications" className="relative p-2 text-slate-500 hover:text-indigo-600 transition-colors">
      <Bell size={20} />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
