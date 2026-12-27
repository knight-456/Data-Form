"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  Code2,
  CreditCard,
  FileText,
  HardDrive,
  HelpCircle,
  LayoutDashboard,
  Package,
  Projector,
  Settings,
  ShieldAlert,
  Smile,
  Users2,
  BarChart3,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { pagesInfo } from "@/utils/pages-info.utils";

export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search BTL apps, pages, or settings..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="BTL Suite">
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.dashboard.path))}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.documents.path))}>
            <FileText className="mr-2 h-4 w-4" />
            <span>BTL Docs</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.storage.path))}>
            <HardDrive className="mr-2 h-4 w-4" />
            <span>BTL Drive</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.tasks.path))}>
            <CheckSquare className="mr-2 h-4 w-4" />
            <span>BTL Tasks</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.product.path))}>
            <Package className="mr-2 h-4 w-4" />
            <span>BTL Products</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.calendar.path))}>
            <Calendar className="mr-2 h-4 w-4" />
            <span>Calendar</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.reports.path))}>
            <BarChart3 className="mr-2 h-4 w-4" />
            <span>Reports & Analytics</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Workspace">
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.projects.path))}>
            <Projector className="mr-2 h-4 w-4" />
            <span>Projects</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.team.path))}>
            <Users2 className="mr-2 h-4 w-4" />
            <span>Team</span>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push(pagesInfo.developers_portal.path))}
          >
            <Code2 className="mr-2 h-4 w-4" />
            <span>Developers Portal</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/super-admin"))}
          >
            <ShieldAlert className="mr-2 h-4 w-4" />
            <span>Super-Admin Console</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.settings.path))}>
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push(pagesInfo.settings.child.billing.path))}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            <span>Billing</span>
            <CommandShortcut>⌘B</CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push(pagesInfo.settings.child.theme.path))}
          >
            <Smile className="mr-2 h-4 w-4" />
            <span>Theme</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Help">
          <CommandItem onSelect={() => runCommand(() => router.push(pagesInfo.help_center.path))}>
            <HelpCircle className="mr-2 h-4 w-4" />
            <span>Help Center</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
