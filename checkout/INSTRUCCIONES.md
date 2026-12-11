# Cobro con Mercado Pago (Matt Fragstore)

La página manda el carrito a `checkout/worker.js` (un Cloudflare Worker gratuito). El worker calcula el precio real con `datos.json`, crea el cobro en Mercado Pago y guarda el pedido. Cuando Mercado Pago confirma el pago, el pedido aparece como **PAGADO ✅** en `inventario.html`.

## 1. Mercado Pago
1. Entra a https://www.mercadopago.com.mx/developers/panel/app y crea una aplicación ("Pagos online" → "Checkout Pro").
2. En **Credenciales de producción**, activa las credenciales (te pide datos de tu negocio).
3. Copia el **Access Token** de producción (empieza con `APP_USR-`). No lo compartas con nadie.

## 2. Cloudflare (gratis)
1. Crea una cuenta en https://dash.cloudflare.com/sign-up.
2. **Workers & Pages → Create → Create Worker**. Nómbralo `mattfragstore-pagos` y dale **Deploy**.
3. **Edit code**: borra todo, pega el contenido de `checkout/worker.js` y dale **Deploy**.
4. **Storage & Databases → KV → Create**: nómbralo `PEDIDOS`.
5. En tu worker: **Settings → Bindings → Add → KV namespace**: nombre de variable `PEDIDOS`, elige el KV que creaste.
6. **Settings → Variables and Secrets → Add**:
   - `MP_TOKEN` (tipo *Secret*): tu Access Token de Mercado Pago.
   - `ADMIN_KEY` (tipo *Secret*): una contraseña que inventes para ver tus pedidos.
   - `SITE_URL` (tipo *Text*): `https://mattfragstore.com/`
7. Copia la dirección del worker (algo como `https://mattfragstore-pagos.TU-USUARIO.workers.dev`).

## 3. Conectar la página
Pon esa dirección en `config.js` → `checkout: "https://..."` (o pídeselo a Claude).

## Cuando cambies precios o promos
Corre `node herramientas/actualizar.js` (o pídeselo a Claude) para actualizar `datos.json` y la versión de los archivos.

## Avisos al celular cuando entra un pago

No hay que configurar nada nuevo en Cloudflare: las llaves de los avisos se crean solas y se guardan en el KV `PEDIDOS`.

1. Actualiza el código del Worker (abre `mattfragstore.com/checkout/copiar.html`, copia, pega en Cloudflare y toca **Deploy**).
2. En el iPhone, abre `mattfragstore.com/inventario.html` en Safari → **Compartir** → **Agregar a pantalla de inicio**.
3. Abre el panel desde ese ícono, entra con tu contraseña y toca **Activar avisos** → **Permitir**.

## Ver las visitas dentro del panel

1. Cloudflare → tu perfil (arriba a la derecha) → **My Profile → API Tokens → Create Token → Create Custom Token**.
   Permiso: **Account · Account Analytics · Read**. Crea el token y cópialo (solo se muestra una vez).
2. En el worker **mattfragstore-pagos → Settings → Variables and Secrets** agrega:
   - `CF_API_TOKEN` (**Secret**): el token del paso 1.
   - `CF_ACCOUNT_ID` (**Text**): el Account ID de tu cuenta.
3. Actualiza el código del worker (copiar.html → pegar → Deploy).
