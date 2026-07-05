"use client";

import { useEffect } from "react";
import { useMantineColorScheme } from "@mantine/core";
import { useAppSettings } from "@/hooks/use-app-settings";

export function AmoledProvider() {
  const { colorScheme } = useMantineColorScheme();
  const amoledMode = useAppSettings((s) => s.amoledMode);

  useEffect(() => {
    const isDark = colorScheme === "dark";
    if (isDark && amoledMode) {
      document.documentElement.classList.add("amoled-mode");
    } else {
      document.documentElement.classList.remove("amoled-mode");
    }
  }, [colorScheme, amoledMode]);

  return null;
}
