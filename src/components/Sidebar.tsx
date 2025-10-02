"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/contexts/I18nContext";
import RoleGuard from "./RoleGuard";
import {
  HomeIcon,
  InboxIcon,
  UserGroupIcon,
  CalendarIcon,
  BellIcon,
  MapIcon,
} from "@heroicons/react/24/outline";

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useI18n();

  const navigation = [
    { name: t("nav.dashboard"), href: "/", icon: HomeIcon },
    { name: t("nav.inbox"), href: "/inbox", icon: InboxIcon },
    { name: t("nav.leads"), href: "/leads", icon: UserGroupIcon },
    { name: t("nav.booking"), href: "/booking", icon: CalendarIcon },
    { name: t("nav.notifications"), href: "/notifications", icon: BellIcon },
    { name: t("nav.roadmap"), href: "/roadmap", icon: MapIcon, adminOnly: true },
  ];

  return (
    <div className="hidden md:flex md:w-64 md:flex-col">
      <div className="flex flex-col flex-grow pt-6 bg-white dark:bg-gray-900 overflow-y-auto border-r border-gray-200 dark:border-gray-700 shadow-lg">
        <div className="flex items-center flex-shrink-0 px-6 mb-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">HL</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-base font-bold text-gray-900 dark:text-white">HomeLeadHub</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Real Estate CRM</p>
            </div>
          </div>
        </div>
        
        <div className="flex-grow flex flex-col">
          <nav className="flex-1 px-3 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const navItem = (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`${
                    isActive
                      ? "bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/50 border-blue-500 text-blue-700 dark:text-blue-300 shadow-md"
                      : "border-transparent text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                  } group flex items-center px-4 py-3 text-sm font-medium border-l-4 rounded-r-xl transition-all duration-200 hover:shadow-sm`}
                >
                  <item.icon
                    className={`${
                      isActive ? "text-blue-500 dark:text-blue-400" : "text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400"
                    } mr-4 flex-shrink-0 h-5 w-5 transition-colors duration-200`}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );

              if (item.adminOnly) {
                return (
                  <RoleGuard key={item.name} allowedRoles={['admin']}>
                    {navItem}
                  </RoleGuard>
                );
              }

              return navItem;
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
