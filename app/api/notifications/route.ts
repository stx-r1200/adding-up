import { NextResponse } from "next/server";
import { readNotificationSettings, writeNotificationSettings } from "@/lib/store";
import { NotificationSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(readNotificationSettings());
}

export async function POST(req: Request) {
  const body = (await req.json()) as NotificationSettings;
  writeNotificationSettings(body);
  return NextResponse.json({ ok: true, settings: body });
}
