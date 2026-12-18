import { NextRequest, NextResponse } from "next/server";
import {
  getAllGiftStates,
  isSharedStoreConfigured,
  isValidGiftId,
  releaseGiftInStore,
  reserveGiftInStore,
} from "@/lib/gifts-store";

export const dynamic = "force-dynamic";

function parseCallerTokens(headerValue: string | null): Record<string, string> {
  if (!headerValue) return {};
  try {
    const parsed = JSON.parse(headerValue);
    if (!parsed || typeof parsed !== "object") return {};
    const safe: Record<string, string> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (typeof val === "string" && val.length > 0 && val.length <= 128) {
        safe[key] = val;
      }
    }
    return safe;
  } catch {
    return {};
  }
}

export async function GET(request: NextRequest) {
  try {
    const callerTokens = parseCallerTokens(
      request.headers.get("x-gift-tokens")
    );
    const data = await getAllGiftStates(callerTokens);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("GET /api/gifts error:", error);
    return NextResponse.json(
      { error: "No se pudo consultar el estado de los regalos." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isSharedStoreConfigured()) {
    return NextResponse.json(
      {
        mode: "local",
        error: "El servidor usa almacenamiento local en este entorno.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      giftId?: string;
      token?: string;
    };

    const { action, giftId, token } = body;

    if (!giftId || !isValidGiftId(giftId)) {
      return NextResponse.json(
        { error: "Regalo no válido." },
        { status: 400 }
      );
    }

    if (!token || typeof token !== "string" || token.length < 8 || token.length > 128) {
      return NextResponse.json(
        { error: "Token de dispositivo inválido." },
        { status: 400 }
      );
    }

    if (action === "reserve") {
      await reserveGiftInStore(giftId, token);
      return NextResponse.json({ ok: true });
    }

    if (action === "release") {
      await releaseGiftInStore(giftId, token);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: "Acción no soportada." },
      { status: 400 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo actualizar la reserva.";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
