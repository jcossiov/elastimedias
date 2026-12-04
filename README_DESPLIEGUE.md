# Guía de Despliegue y Operación — Fase 1 Elastimedias (`elastimedias.com`)

## 1. Arquitectura de la Fase 1
- **Frontend (`web/`)**: React + Vite + Tailwind CSS v4 (compila a archivos estáticos `web/dist/` para subir directo a **GoDaddy** con `public/.htaccess`).
- **Backend "El Coco" (`supabase/`)**:
  - `migrations/001_el_coco_schema.sql`: Tablas (`clientes`, `productos`, `banners`, `pedidos`, `pagos`, `medidas_clinicas`, `orden_produccion`), RLS (Ley 1581 de 2012) y función RPC `registrar_solicitud_web`.
  - `migrations/002_seed_catalogo_inicial.sql`: Catálogo dual inicial (5 a medida + 3 comerciales) y banners de lanzamiento.
  - `functions/bold-create-link`: Crea links de pago en Bold API (o Sandbox si falta `BOLD_API_KEY`).
  - `functions/bold-webhook`: Recibe confirmación en tiempo real de Bold, valida firma HMAC-SHA256 (`BOLD_WEBHOOK_SECRET`) y actualiza `pagos` + `pedidos`.

---

## 2. Desarrollo Local (Modo Sandbox)
No requiere llaves de Supabase ni Bold para probar el flujo completo (los datos se guardan en `localStorage`):

```bash
cd web
npm install
npm run dev
```
- **Tienda pública:** `http://localhost:5173/`
- **Panel Administrativo ("El Coco"):** `http://localhost:5173/#/admin`

---

## 3. Paso a Producción (Supabase + Bold + GoDaddy)

### Paso A: Configurar Supabase ("El Coco")
1. Crear un proyecto nuevo en Supabase.
2. En el **SQL Editor**, ejecutar en orden:
   - `supabase/migrations/001_el_coco_schema.sql`
   - `supabase/migrations/002_seed_catalogo_inicial.sql`
3. En **Authentication → Users**, crear el usuario de Gerencia/Recepción (Doña Nora) para el acceso al Panel Admin `#/admin`.

### Paso B: Desplegar Edge Functions y Llaves de Bold
1. Instalar/autenticar Supabase CLI y enlazar el proyecto:
   ```bash
   supabase link --project-ref TU_PROJECT_REF
   ```
2. Configurar secretos en Supabase:
   ```bash
   supabase secrets set BOLD_API_KEY="tu_api_key_de_bold"
   supabase secrets set BOLD_WEBHOOK_SECRET="tu_webhook_secret_de_bold"
   ```
3. Desplegar funciones:
   ```bash
   supabase functions deploy bold-create-link --no-verify-jwt
   supabase functions deploy bold-webhook --no-verify-jwt
   ```
4. En el panel de **Bold**, registrar la URL del webhook:
   `https://TU-PROYECTO.supabase.co/functions/v1/bold-webhook`

### Paso C: Compilar Frontend y Subir a GoDaddy
1. Copiar `web/.env.example` a `web/.env.local` y completar con las llaves reales:
   ```env
   VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-anon-key
   VITE_WHATSAPP_NUMBER=573043880108
   VITE_SITE_URL=https://elastimedias.com
   ```
2. Compilar el paquete de producción:
   ```bash
   cd web
   npm run build
   ```
3. Subir todo el contenido de `web/dist/` (incluyendo `.htaccess`) a la carpeta `public_html/` del cPanel/Hosting de GoDaddy (reemplazando el WordPress anterior tras respaldarlo).

