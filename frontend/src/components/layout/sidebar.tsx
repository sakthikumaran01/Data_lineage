
'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarRail,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  GitGraph,
  Search,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/lineage-explorer', icon: GitGraph, label: 'Lineage Explorer' },
  { href: '/search', icon: Search, label: 'Search' },
  { href: '/reports', icon: FileText, label: 'Reports' },
  { href: '/admin', icon: ShieldCheck, label: 'Admin', adminOnly: true },
];

export function AppSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const role = searchParams.get('role');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const createHref = (href: string) => {
    const params = new URLSearchParams(searchParams.toString());
    return `${href}?${params.toString()}`;
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarRail />
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {isClient && navItems.map((item) => {
            if (item.adminOnly && role !== 'Admin') {
              return null;
            }
            return (
              <SidebarMenuItem key={item.label}>
                <Link href={createHref(item.href)}>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={{ children: item.label, side: 'right' }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        
      </SidebarFooter>
    </Sidebar>
  );
}
