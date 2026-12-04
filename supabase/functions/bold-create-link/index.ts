// Supabase Edge Function: bold-create-link
// Genera un link de pago oficial en Bold API y registra el intento en public.pagos.
// Si BOLD_API_KEY no está configurada aún, opera en modo Sandbox seguro.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { pedido_id, codigo_pedido, monto_cop, descripcion, redirect_url } = await req.json();

    if (!pedido_id || !monto_cop || monto_cop <= 0) {
      return new Response(
        JSON.stringify({ error: "pedido_id y monto_cop > 0 son obligatorios." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const boldApiKey = Deno.env.get("BOLD_API_KEY");

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const referenciaBold = `${codigo_pedido || "ELM"}-${Date.now()}`;

    let linkPagoUrl = "";
    let modo = "sandbox";

    if (boldApiKey) {
      // Llamada oficial a Bold Payments Link API
      const boldRes = await fetch("https://integrations.api.bold.co/online/link/v1", {
        method: "POST",
        headers: {
          "Authorization": `x-api-key ${boldApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount_type: "CLOSE",
          amount: {
            currency: "COP",
            total_amount: Math.round(monto_cop),
            tip_amount: 0,
          },
          reference: referenciaBold,
          description: descripcion || `Pedido Elastimedias ${codigo_pedido}`,
          callback_url: redirect_url || "https://elastimedias.com/?pago=confirmado",
        }),
      });

      const boldData = await boldRes.json();
      if (!boldRes.ok) {
        throw new Error(boldData?.message || "Error al generar link en Bold API");
      }

      linkPagoUrl = boldData?.payload?.url || boldData?.url || "";
      modo = "produccion";
    } else {
      // Modo Sandbox local/preview mientras Doña Nora suministra las llaves de Bold
      const baseRedirect = redirect_url || "https://elastimedias.com/";
      linkPagoUrl = `${baseRedirect}?bold_sandbox=1&ref=${encodeURIComponent(referenciaBold)}&amount=${Math.round(monto_cop)}`;
    }

    const { error: insertError } = await supabase.from("pagos").insert({
      pedido_id,
      pasarela: "bold",
      referencia_bold: referenciaBold,
      link_pago_url: linkPagoUrl,
      monto_cop: Math.round(monto_cop),
      estado_pago: "pendiente",
    });

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({
        ok: true,
        modo,
        referencia_bold: referenciaBold,
        link_pago_url: linkPagoUrl,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Error inesperado" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

