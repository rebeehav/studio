'use client';

import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { AppHeader } from '@/components/layout/header';
import { Logo } from '@/components/logo';
import { 
  LayoutGrid, 
  CheckSquare, 
  Calendar, 
  AlertTriangle, 
  BarChart2 
} from 'lucide-react';

const navItems = [
  { href: '/dashboard/all', label: 'All Tasks', icon: LayoutGrid },
  { href: '/dashboard/today', label: 'Today', icon: Calendar },
  { href: '/dashboard/overdue', label: 'Overdue', icon: AlertTriangle },
  { href: '/dashboard/completed', label: 'Completed', icon: CheckSquare },
  { href: '/dashboard/analysis', label: 'Analysis', icon: BarChart2 },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  href={item.href}
                  isActive={pathname === item.href}
                  asChild
                >
                  <a href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <AppHeader />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
