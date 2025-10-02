"use client";

import { BellIcon, UserCircleIcon, LanguageIcon, UserGroupIcon, SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import { useI18n } from "@/contexts/I18nContext";
import { useAppState } from "@/contexts/AppStateContext";
import { useTheme } from "@/contexts/ThemeContext";

export default function TopNav() {
  const { language, setLanguage, t } = useI18n();
  const { role, setRole, isAdmin } = useAppState();
  const { theme, toggleTheme } = useTheme();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hr' : 'en');
  };

  const toggleRole = () => {
    setRole(role === 'admin' ? 'agent' : 'admin');
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side - could be breadcrumbs or page title */}
        <div className="flex items-center">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            HomeLeadHub
          </h1>
        </div>
        
        {/* Right side - controls, notifications and user menu */}
        <div className="flex items-center space-x-4">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <MoonIcon className="h-4 w-4" />
            ) : (
              <SunIcon className="h-4 w-4" />
            )}
            <span className="hidden sm:block">{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>

          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            title={`Switch to ${language === 'en' ? 'Croatian' : 'English'}`}
          >
            <LanguageIcon className="h-4 w-4" />
            <span className="hidden sm:block">{t(`language.${language === 'en' ? 'hr' : 'en'}`)}</span>
          </button>

          {/* Role Toggle */}
          <button
            onClick={toggleRole}
            className={`flex items-center space-x-2 px-3 py-2 text-sm rounded-md transition-colors ${
              isAdmin 
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800' 
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            title={`Switch to ${role === 'admin' ? 'Agent' : 'Admin'} role`}
          >
            <UserGroupIcon className="h-4 w-4" />
            <span className="hidden sm:block">{t(`roles.${role}`)}</span>
          </button>

          {/* Notifications */}
          <button className="relative p-2 text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full">
            <BellIcon className="h-6 w-6" />
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400 ring-2 ring-white dark:ring-gray-800"></span>
          </button>
          
          {/* User Menu */}
          <button className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg p-2">
            <UserCircleIcon className="h-8 w-8" />
            <span className="hidden sm:block text-sm font-medium">John Doe</span>
          </button>
        </div>
      </div>
    </header>
  );
}
