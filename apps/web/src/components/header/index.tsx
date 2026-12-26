"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Check, LogOut, MoonIcon, Settings, SunIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BtlAppSwitcher } from "@/components/btl-app-switcher";
import { BtlNotificationCenter } from "@/components/btl-notification-center";
import { useAuth } from "@/provider/auth.provider";
import { pagesInfo } from "@/utils/pages-info.utils";

import { themeModeConst } from "./data";

function getInitials(name?: string) {
  if (!name) return "BT";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const Header = () => {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  const displayName = user?.name || "Workspace User";
  const initials = getInitials(user?.name);

  const handleSettingsClick = () => {
    router.push(pagesInfo.settings.path);
  };

  const handleLogoutClick = () => {
    logout();
    router.replace(pagesInfo.login.path);
  };

  return (
    <header className="w-full sticky top-0 z-40 bg-background/95 backdrop-blur flex items-center justify-between gap-3 h-16 px-4 sm:px-5 shadow-sm border-b supports-[backdrop-filter]:bg-background/70">
      <span className="font-semibold text-lg sm:text-xl text-primary truncate">
        Beyond The Limits
      </span>

      <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
        <Button
          variant="outline"
          className="hidden md:flex gap-2 text-muted-foreground"
          onClick={() =>
            document.dispatchEvent(
              new KeyboardEvent("keydown", { key: "k", ctrlKey: true, metaKey: true })
            )
          }
        >
          <span className="text-xs">Search...</span>
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <span>⌘</span>K
          </kbd>
        </Button>

        <BtlAppSwitcher />
        <BtlNotificationCenter />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Toggle theme">
              <SunIcon className="h-[1.1rem] w-[1.1rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <MoonIcon className="absolute h-[1.1rem] w-[1.1rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="font-bodyPri" align="end">
            {Object.values(themeModeConst).map((themeMode, index) => (
              <DropdownMenuItem
                key={index}
                className="flex items-center justify-between gap-3 cursor-pointer"
                onClick={() => setTheme(themeMode?.key)}
              >
                {themeMode?.label}
                {theme === themeMode?.key && <Check size={16} />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className="cursor-pointer" asChild>
            <Avatar className="h-9 w-9 border">
              <AvatarImage src="" alt={displayName} />
              <AvatarFallback className="capitalize bg-primary text-primary-foreground text-xs font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="rounded-xl border-none bg-transparent p-0 shadow-none"
            align="end"
          >
            <Card className="w-[280px]">
              <CardContent className="w-full px-0 py-0 space-y-1">
                <div className="w-full p-4 flex flex-col items-center justify-center gap-2">
                  <Avatar className="w-14 h-14">
                    <AvatarImage src="" alt={displayName} />
                    <AvatarFallback className="capitalize bg-primary text-primary-foreground text-lg font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-semibold text-sm capitalize line-clamp-1">
                    {displayName}
                  </span>
                  <span className="font-normal text-xs text-muted-foreground uppercase tracking-wider">
                    {user?.role || "member"}
                  </span>
                </div>
                <Separator />
                <div className="p-1.5 space-y-1">
                  <Button
                    variant="ghost"
                    onClick={handleSettingsClick}
                    className="w-full flex items-center justify-start gap-2 rounded-lg h-9 text-sm cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleLogoutClick}
                    className="w-full flex items-center justify-start gap-2 rounded-lg h-9 text-sm text-destructive hover:text-destructive cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out
                  </Button>
                </div>
              </CardContent>
            </Card>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
