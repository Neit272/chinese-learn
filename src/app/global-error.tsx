"use client";

import { MantineProvider, createTheme, Container, Title, Text, Button } from "@mantine/core";

const theme = createTheme({ primaryColor: "pink" });

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body>
        <MantineProvider theme={theme}>
          <Container size="sm" py="xl" ta="center">
            <Title order={2} mb="md">
              Đã xảy ra lỗi
            </Title>
            <Text c="dimmed" mb="lg">
              Có lỗi bất ngờ xảy ra.
            </Text>
            <Button color="pink" onClick={reset}>
              Thử lại
            </Button>
          </Container>
        </MantineProvider>
      </body>
    </html>
  );
}
