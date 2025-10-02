import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import TopNav from "@/components/TopNav";
import Sidebar from "@/components/Sidebar";
import ChatWidget from "@/components/ChatWidget";
import { I18nProvider } from "@/contexts/I18nContext";
import { AppStateProvider } from "@/contexts/AppStateContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HomeLeadHub",
  description: "Real Estate Lead Management Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider>
          <I18nProvider>
            <AppStateProvider>
              <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
                {/* Sidebar */}
                <Sidebar />
                
                {/* Main Content Area */}
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Top Navigation */}
                  <TopNav />
                  
                  {/* Page Content */}
                  <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
                    {children}
                  </main>
                </div>
              </div>
              
              {/* Chat Widget */}
              <ChatWidget />
            </AppStateProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}