# Lumen · Tienda en línea full-stack

![CI](https://github.com/Nahum-MD/my-store/actions/workflows/ci.yml/badge.svg)

Papelería en línea construida con **Next.js 16 (App Router), TypeScript, Supabase y Stripe**: catálogo con búsqueda y filtros, carrito persistente, pago con Stripe Checkout, historial de pedidos y panel de administración protegido por rol.

**🔗 Demo:** https://my-store-nu-ten.vercel.app

> Es una tienda de demostración: los pagos están en **modo de prueba**. Para probar la compra completa, crea una cuenta y paga con la tarjeta `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC. No se hace ningún cargo real.

![Flujo de compra: catálogo, carrito, pago y pedido](docs/screenshots/compra.gif)

## Funciones

- **Catálogo** con búsqueda por texto, filtro por categoría y rango de precio, solo disponibles y orden. Los filtros viven en la URL, así que se pueden compartir y funcionan con el botón atrás.
- **Detalle de producto** con existencias en tiempo real y productos relacionados.
- **Carrito** que persiste entre visitas y se sincroniza entre pestañas, con límites por existencias.
- **Pago con Stripe Checkout.** El servidor recalcula precios y existencias antes de cobrar.
- **Pedidos** creados por un webhook firmado, con descuento de inventario en una sola transacción.
- **Historial de pedidos** del cliente con detalle y estado.
- **Panel de administración** (solo rol admin): alta y edición de productos con validación, activar o desactivar, y gestión del estado de los pedidos.

| Inicio                                                   | Catálogo                                    |
| -------------------------------------------------------- | ------------------------------------------- |
| ![Inicio](docs/screenshots/inicio.webp)                  | ![Catálogo](docs/screenshots/catalogo.webp) |
| **Detalle**                                              | **Carrito**                                 |
| ![Detalle de producto](docs/screenshots/detalle.webp)    | ![Carrito](docs/screenshots/carrito.webp)   |
| **Admin: pedidos**                                       | **Móvil**                                   |
| ![Panel de pedidos](docs/screenshots/admin-pedidos.webp) | ![Vista móvil](docs/screenshots/movil.webp) |

## Stack

| Área                 | Tecnología                                                            |
| -------------------- | --------------------------------------------------------------------- |
| Framework            | Next.js 16 (App Router, Server Components, Server Actions, Turbopack) |
| Lenguaje             | TypeScript en modo estricto                                           |
| Estilos              | Tailwind CSS v4                                                       |
| Base de datos y auth | Supabase (Postgres, Auth, Row Level Security, Storage)                |
| Pagos                | Stripe Checkout + webhooks                                            |
| Validación           | Zod                                                                   |
| Pruebas              | Vitest (unitarias) y Playwright (E2E)                                 |
| CI / Despliegue      | GitHub Actions y Vercel                                               |

## Arquitectura del pago

```mermaid
sequenceDiagram
  participant C as Cliente
  participant N as Next.js (Server Action)
  participant DB as Supabase (Postgres)
  participant S as Stripe
  participant W as Webhook

  C->>N: Proceder al pago (solo ids y cantidades)
  N->>DB: Precios y existencias actuales
  N->>S: Crear sesión de Checkout
  S-->>C: Página de pago de Stripe
  C->>S: Paga con tarjeta
  S->>W: checkout.session.completed (firmado)
  W->>S: Consulta la sesión y sus renglones
  W->>DB: create_order_from_checkout() en una transacción
  S-->>C: Redirige a /checkout/exito
```

## Decisiones técnicas

**Seguridad en capas.** Cada acción se protege en tres niveles: `proxy.ts` redirige rápido a quien no tiene sesión; cada página y Server Action vuelve a verificar al usuario o el rol en el servidor; y **Row Level Security** en Postgres impide leer o modificar filas ajenas aunque las capas anteriores fallaran. Las escrituras del admin pasan por RLS con la sesión del admin, no con la llave secreta.

**Nadie puede ascenderse a admin.** La política RLS permite a cada usuario editar su propio perfil, pero un privilegio por columna (`grant update (full_name)`) impide tocar `role`. Lo verifiqué simulando un usuario autenticado en SQL.

**El precio lo decide el servidor.** El carrito vive en `localStorage` y cualquiera puede editarlo, así que la Server Action solo acepta `productId` y `quantity` (validados con Zod) y consulta precios y existencias en la base de datos antes de crear la sesión de Stripe.

**Pedidos idempotentes y atómicos.** Stripe puede reenviar un webhook varias veces. Una restricción `unique` sobre el id de la sesión y una función SQL (`create_order_from_checkout`) garantizan **un solo pedido por pago**, y crean pedido, renglones y descuento de existencias en una sola transacción. Esa función solo la puede ejecutar el rol de servicio.

**El historial no cambia con el catálogo.** Cada renglón del pedido guarda una copia del nombre y del precio pagado, así que editar o desactivar un producto no altera pedidos pasados.

**Dinero en centavos.** Los precios son enteros (`4500` = $45.00 MXN) para evitar errores de redondeo, igual que en Stripe.

**Streaming sin perder los 404 reales.** Los resultados del catálogo y los productos relacionados llegan dentro de `<Suspense>` con _skeletons_, pero **después** de las verificaciones que llaman a `notFound()`. Un `loading.tsx` habría enviado un código 200 antes de saber si la página existe.

**Carrito con `useSyncExternalStore`.** Estado compartido entre el encabezado, el botón y la página del carrito sin Context, sin errores de hidratación y sincronizado entre pestañas con el evento `storage`.

**Tipos de punta a punta.** Los tipos de la base de datos se generan con `supabase gen types`, y los de cada consulta se deducen del `select`. Por ejemplo, `Record<OrderStatus, …>` obliga a cubrir todos los estados del pedido, y un `switch` con `satisfies never` detecta en compilación un orden de catálogo sin manejar.

## Modelo de datos

| Tabla         | Contenido                                            | Acceso                                            |
| ------------- | ---------------------------------------------------- | ------------------------------------------------- |
| `profiles`    | Nombre y rol (`customer` / `admin`)                  | Cada usuario el suyo; el admin, todos             |
| `categories`  | Categorías del catálogo                              | Lectura pública; escritura solo admin             |
| `products`    | Precio en centavos, existencias, imagen, `is_active` | Públicos los activos; el admin, todos             |
| `orders`      | Pedido pagado e ids de Stripe                        | Cada cliente los suyos; solo el servidor los crea |
| `order_items` | Renglones con copia del nombre y el precio           | Según su pedido                                   |

El esquema completo, con RLS, está en [`supabase/migrations`](supabase/migrations).

## Pruebas

```bash
npm test          # 53 pruebas unitarias (Vitest)
npm run test:e2e  # 10 pruebas E2E (Playwright)
```

- **Unitarias:** carrito (límites, persistencia y datos corruptos), filtros de la URL, validación de productos, cálculo del checkout, transiciones de estado, redirección segura contra _open redirects_ y formato de moneda y fechas en la zona horaria de México.
- **E2E:** búsqueda y filtros, 404 de productos inactivos, carrito persistente, redirección a login, credenciales incorrectas, bloqueo del admin a clientes y redirección a Stripe Checkout.
- **CI:** cada push y pull request ejecuta lint, verificación de tipos, pruebas unitarias, build y E2E en GitHub Actions.

## Ejecutar en local

**Requisitos:** Node.js 26, una cuenta de Supabase, una de Stripe (modo de prueba) y el [Stripe CLI](https://docs.stripe.com/stripe-cli).

```bash
git clone https://github.com/Nahum-MD/my-store.git
cd my-store
npm ci
cp .env.example .env.local   # completa los valores
```

1. En el SQL Editor de Supabase, ejecuta en orden los archivos de `supabase/migrations/` y después `supabase/seed.sql`.
2. Reenvía los webhooks de Stripe a tu máquina y copia el `whsec_...` que imprime a `.env.local`:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
3. Arranca la app:
   ```bash
   npm run dev
   ```
4. Para tener acceso de admin, regístrate y ejecuta en Supabase:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');
   ```

### Variables de entorno

| Variable                                       | Uso                                                |
| ---------------------------------------------- | -------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                     | URL del proyecto de Supabase                       |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`         | Llave pública (respeta RLS)                        |
| `SUPABASE_SECRET_KEY`                          | Llave secreta, solo para el webhook en el servidor |
| `STRIPE_SECRET_KEY`                            | Llave secreta de Stripe (`sk_test_...`)            |
| `STRIPE_WEBHOOK_SECRET`                        | Secreto de firma del webhook                       |
| `NEXT_PUBLIC_SITE_URL`                         | URL pública del sitio                              |
| `E2E_CUSTOMER_EMAIL` / `E2E_CUSTOMER_PASSWORD` | Cuenta de cliente para las pruebas E2E             |

## Estructura

```
src/
├── app/                # Rutas (App Router): tienda, cuenta, pedidos, admin, webhook
├── components/         # Componentes de UI (catálogo, carrito, formularios, admin)
├── lib/
│   ├── supabase/       # Clientes de servidor, de administración y del proxy
│   ├── validation/     # Esquemas Zod
│   ├── admin/          # Consultas y Server Actions del panel
│   └── *.ts            # Lógica pura con pruebas: carrito, checkout, filtros, formato
├── proxy.ts            # Refresco de sesión y rutas protegidas
└── types/database.ts   # Tipos generados desde Supabase
e2e/                    # Pruebas Playwright
supabase/migrations/    # Esquema, RLS y funciones SQL
```

## Limitaciones conocidas y siguientes pasos

- **Carrera por la última pieza:** dos personas pueden pagar la misma pieza al mismo tiempo. La mejora sería reservar inventario al crear la sesión de pago y liberarlo si expira.
- **Cancelar no reembolsa:** el reembolso se hace desde Stripe. Se podría automatizar con la API de reembolsos y reponer existencias.
- **Confirmación de correo desactivada** para que la demo se pueda probar al instante. En producción se activaría con un proveedor SMTP como Resend.
- **Imágenes:** se suben manualmente a Supabase Storage. El siguiente paso sería subirlas desde el panel de admin.
- Variantes de producto (color, rayado), cupones y cálculo de envío quedaron fuera del alcance.

## Autor

**Nahum** · [GitHub](https://github.com/Nahum-MD)
