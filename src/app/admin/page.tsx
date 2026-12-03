import type { Metadata } from "next";
import {
  getExpectedAdminPassword,
  isAuthenticatedAdmin,
  isProductionConfigured,
} from "@/lib/auth";
import { isEphemeralServerless } from "@/lib/cms-store";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Website Manager CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAuthenticatedAdmin();
  const { isDefaultDevPassword } = getExpectedAdminPassword();

  return (
    <AdminDashboardClient
      initialAuth={{
        authenticated,
        isDefaultDevPassword,
        productionConfigured: isProductionConfigured(),
        emailNotificationsConfigured: Boolean(
          process.env.RESEND_API_KEY && process.env.CATERING_NOTIFICATION_EMAIL
        ),
        isEphemeralServerless: isEphemeralServerless(),
      }}
    />
  );
}
