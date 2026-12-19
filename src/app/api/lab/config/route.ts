import { NextRequest, NextResponse } from "next/server";
import { getSecurityConfig, SecurityConfig, updateSecurityConfig } from "@/lib/db";

export async function GET() {
  const config = await getSecurityConfig();
  return NextResponse.json({ config });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      key?: keyof SecurityConfig;
      mode?: "vulnerable" | "secure";
      preset?: "vulnerable" | "secure";
    };

    if (body.preset === "vulnerable" || body.preset === "secure") {
      const keys: Array<keyof SecurityConfig> = ["sqli", "xss", "csrf", "idor"];
      for (const k of keys) {
        await updateSecurityConfig(k, body.preset);
      }
      const config = await getSecurityConfig();
      return NextResponse.json({ config });
    }

    if (
      body.key &&
      ["sqli", "xss", "csrf", "idor"].includes(body.key) &&
      (body.mode === "vulnerable" || body.mode === "secure")
    ) {
      await updateSecurityConfig(body.key, body.mode);
      const config = await getSecurityConfig();
      return NextResponse.json({ config });
    }

    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Failed to update security config" }, { status: 500 });
  }
}
