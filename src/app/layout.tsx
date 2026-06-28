import type { Metadata, Viewport } from "next";
import { ColorSchemeScript, MantineProvider, createTheme, AppShell, AppShellMain } from "@mantine/core";
import { QueryProvider } from "@/lib/query";
import { BottomNav } from "@/components/layout/bottom-nav";
import { PageTransition } from "@/components/page-transition";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chinese-Learn",
  description: "Học tiếng Trung qua flashcard",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

const theme = createTheme({
  primaryColor: "pink",
  fontSizes: {
    xs: "12px",
    sm: "14px",
    md: "16px",
    lg: "18px",
    xl: "20px",
  },
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme="light">
          <QueryProvider>
            <AppShell footer={{ height: 64 }} padding="md">
              <AppShellMain>
                <PageTransition>{children}</PageTransition>
              </AppShellMain>
              <BottomNav />
            </AppShell>
          </QueryProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
