"use client";

import { useRouter, usePathname } from "next/navigation";
import { AppShell, UnstyledButton, Text } from "@mantine/core";
import {
  IconLayoutDashboard,
  IconSearch,
  IconBook2,
  IconSettings,
} from "@tabler/icons-react";
import { useScrollDirection } from "@/hooks/use-scroll-direction";

const NAV_ITEMS = [
  { label: "Trang chủ", icon: IconLayoutDashboard, path: "/" },
  { label: "Từ điển", icon: IconSearch, path: "/dictionary" },
  { label: "Ngữ pháp", icon: IconBook2, path: "/grammar" },
  { label: "Cài đặt", icon: IconSettings, path: "/settings" },
] as const;

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const isHidden = useScrollDirection();

  return (
    <AppShell.Footer
      style={{
        transform: `translateY(${isHidden ? "100%" : "0"})`,
        transition: "transform 0.3s ease",
      }}
      withBorder={false}
      p={0}
      zIndex={200}
    >
      <nav
        style={{
          display: "flex",
          height: 64,
          borderTop: "1px solid var(--mantine-color-default-border)",
          backgroundColor: "var(--mantine-color-body)",
        }}
      >
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const isActive = pathname === path;
          return (
            <UnstyledButton
              key={path}
              onClick={() => router.push(path)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                minHeight: 44,
                minWidth: 44,
                color: isActive
                  ? "var(--mantine-color-pink-6)"
                  : "var(--mantine-color-gray-6)",
              }}
            >
              <Icon size={22} stroke={1.5} />
              <Text size="10" fw={500} style={{ lineHeight: 1 }}>
                {label}
              </Text>
            </UnstyledButton>
          );
        })}
      </nav>
    </AppShell.Footer>
  );
}
