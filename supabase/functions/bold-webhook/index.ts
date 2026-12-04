// Supabase Edge Function: bold-webhook
// Recibe notificaciones en tiempo real de Bold y actualiza public.pagos y public.pedidos.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody);

    // Validación criptográfica HMAC-SHA256 si BOLD_WEBHOOK_SECRET está configurado
    const webhookSecret = Deno.env.get("BOLD_WEBHOOK_SECRET");
    const signatureHeader = req.headers.get("x-bold-signature");
    if (webhookSecret) {
      if (!signatureHeader) {
        return new Response("Missing signature", { status: 401 });
      }
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        enc.encode(webhookSecret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const mac = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
      const bytes = new Uint8Array(mac);
      const expectedHex = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const expectedBase64 = btoa(String.fromCharCode(...bytes));
      const normalizedSig = signatureHeader.trim();
      if (normalizedSig !== expectedHex && normalizedSig !== expectedBase64) {
        return new Response("Invalid signature", { status: 401 });
      }
    }

    const reference =
      payload?.data?.metadata?.reference ||
      payload?.reference ||
      payload?.data?.reference;

    const eventType = (payload?.type || payload?.status || "").toUpperCase();

    if (!reference) {
      return new Response(JSON.stringify({ ignored: true, reason: "No reference" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    let nuevoEstadoPago: "pendiente" | "aprobado" | "rechazado" | "expirado" = "pendiente";
    if (eventType.includes("APPROVED") || eventType === "SALE_APPROVED") {
      nuevoEstadoPago = "aprobado";
    } else if (eventType.includes("REJECTED") || eventType.includes("FAILED")) {
      nuevoEstadoPago = "rechazado";
    } else if (eventType.includes("VOID") || eventType.includes("EXPIRED")) {
      nuevoEstadoPago = "expirado";
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: pago, error: pagoErr } = await supabase
      .from("pagos")
      .update({
        estado_pago: nuevoEstadoPago,
        payload_webhook: payload,
        pagado_at: nuevoEstadoPago === "aprobado" ? new Date().toISOString() : null,
      })
      .eq("referencia_bold", reference)
      .select("pedido_id")
      .single();

    if (pagoErr) throw pagoErr;

    if (nuevoEstadoPago === "aprobado" && pago?.pedido_id) {
      await supabase
        .from("pedidos")
        .update({ estado_pedido: "pagado", updated_at: new Date().toISOString() })
        .eq("id", pago.pedido_id);
    }

    return new Response(JSON.stringify({ ok: true, reference, estado: nuevoEstadoPago }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Webhook error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});

