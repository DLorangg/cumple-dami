# Cumple de Dami · Invitación + Lista de Regalos

Invitación digital mobile-first para el cumpleaños de Dami (9 de enero de 2027 en Centenario, Neuquén), con mapa interactivo, cuenta regresiva en vivo, calendario (Google Calendar + `.ics`), alias con copia rápida y lista de regalos con reserva anónima sin iniciar sesión.

## Edición rápida

Todo el contenido editable (foto, títulos, fecha, horarios, lugar, mapa, regalos y alias) está centralizado en [`src/config/event.ts`](src/config/event.ts).

## Desarrollo local

```bash
npm install
npm run dev
```

## Reservas compartidas entre invitados (opcional / recomendado en Vercel)

Sin variables de entorno funciona en modo local (`localStorage`).  
Para que las reservas de regalos se sincronicen entre todos los invitados sin pedir login:

1. En Vercel, abrí tu proyecto → **Storage** (o **Marketplace**) → agregá **Upstash Redis** (plan gratuito).
2. Vercel inyecta automáticamente `KV_REST_API_URL` y `KV_REST_API_TOKEN` (o `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`).
3. Redesplegá y listo: las reservas quedan atómicas y compartidas en tiempo real.
