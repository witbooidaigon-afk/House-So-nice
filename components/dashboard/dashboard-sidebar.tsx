import Link from "next/link";

import { trackingMenu } from "@/data/site";
import { cn } from "@/lib/utils";

import {
  DashboardIcon,
  LogoutIcon,
  PhotoPlusIcon,
  SettingsIcon,
} from "@/components/ui/icons";

const iconMap = {
  dashboard: DashboardIcon,
  "photo-plus": PhotoPlusIcon,
  settings: SettingsIcon,
} as const;

export function DashboardSidebar() {
  return (
    <>
      <aside className="fixed top-20 hidden h-[calc(100vh-5rem)] w-64 border-r border-outline-variant/10 bg-surface-container-lowest px-6 pt-8 md:flex">
        <div className="w-full space-y-8">
          <div className="flex flex-col gap-2">
            <label className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/50">
              Main Menu
            </label>
            {trackingMenu.map((item, index) => {
              const Icon = iconMap[item.icon];

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[8px] px-4 py-3 text-sm font-bold tracking-tight",
                    index === 0
                      ? "bg-primary-container text-on-primary-container"
                      : "text-on-surface-variant hover:text-primary"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="border-t border-outline-variant/10 pt-8">
            <Link
              href="#"
              className="flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-tight text-on-surface-variant hover:text-error"
            >
              <LogoutIcon className="h-5 w-5" />
              <span>Logout</span>
            </Link>
          </div>
        </div>
      </aside>

      <div className="mb-8 flex gap-3 overflow-x-auto md:hidden">
        {trackingMenu.map((item, index) => {
          const Icon = iconMap[item.icon];

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-[8px] px-4 py-3 text-xs font-bold uppercase tracking-[0.18em]",
                index === 0
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container-low text-on-surface-variant"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}
