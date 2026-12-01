const CERTIFICATE_LOG_PATH = "/dashboard/certificates";

export function validatedReturnTo(value?: string | null) {
  if (
    !value ||
    !value.startsWith("/dashboard") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return CERTIFICATE_LOG_PATH;
  }

  try {
    const url = new URL(value, "http://localhost");
    const validDashboardPath =
      url.origin === "http://localhost" &&
      (url.pathname === "/dashboard" ||
        url.pathname.startsWith("/dashboard/"));
    return validDashboardPath
      ? `${url.pathname}${url.search}`
      : CERTIFICATE_LOG_PATH;
  } catch {
    return CERTIFICATE_LOG_PATH;
  }
}
