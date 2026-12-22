# Frontend – Dólar Oportunidades

Prototipo en React + Vite + TypeScript que consume la minimal API (`../DolarOpportunityApi`)
y usa [Winkfold](https://winkfold.akoder.xyz/) (`@winkfold/avatars`) para los avatares animados.

## Correr

```bash
# 1. Levantar la API (perfil "https" -> https://localhost:7236)
# 2. Levantar el frontend
npm install
npm run dev     # http://localhost:5173
```

La URL de la API se configura en `.env.development` (`VITE_API_URL`).
El navegador tiene que confiar en el certificado de desarrollo (`dotnet dev-certs https --trust`).
Si corrés la API con el perfil `http`, usá `VITE_API_URL=http://localhost:5101`.

## Qué hace

- Pantalla `/`: buscar y guardar. Pantalla `/guardadas`: lista lo guardado (`GET /opportunities`).
- Botón **Buscar oportunidades** (no guarda): `GET /opportunities/search`, con escena animada
  de espera, lluvia de monedas al terminar y tarjetas que aparecen con animación.
- Cada card tiene un botón **Guardar** (`POST /opportunities`) y **Ver guardadas** lleva a la pantalla `/guardadas`.
