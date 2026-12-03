import { NextResponse } from "next/server";
import {
  getExpectedAdminPassword,
  isAuthenticatedAdmin,
  isProductionConfigured,
} from "@/lib/auth";
import { isEphemeralServerless } from "@/lib/cms-store";

export async function GET() {
  const authenticated = await isAuthenticatedAdmin();
  const { isDefaultDevPassword } = getExpectedAdminPassword();
  return NextResponse.json({
    authenticated,
    isDefaultDevPassword,
    productionConfigured: isProductionConfigured(),
    emailNotificationsConfigured: Boolean(
      process.env.RESEND_API_KEY && process.env.CATERING_NOTIFICATION_EMAIL
    ),
    isEphemeralServerless: isEphemeralServerless(),
  });
}
