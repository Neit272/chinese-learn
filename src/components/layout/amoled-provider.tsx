"use client";

import { useEffect } from "react";
import { useMantineColorScheme } from "@mantine/core";
import { useAppSettings } from "@/hooks/use-app-settings";

export function AmoledProvider() {
  const { colorScheme } = useMantineColorScheme();

  useEffect(() => {
    const isDark = colorScheme === "dark";
    if (isDark) {
      document.documentElement.classList.add("amoled-mode");
    } else {
      document.documentElement.classList.remove("amoled-mode");
    }
  }, [colorScheme]);

  return null;
}
