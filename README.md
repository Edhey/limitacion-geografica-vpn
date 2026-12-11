# Caso 6 · Simulador VPN desde China (Netflix & YouTube)

Aplicación interactiva en React + Vite creada para una presentación grupal sobre el **Caso 6: Contenido bloqueado geográficamente** (estudiante en China sorteando el Gran Cortafuegos / GFW) [Demo en vivo](https://limitacion-geografica-vpn.vercel.app).

## Funcionalidades

- **Navegador simulado** con pestañas de Netflix y YouTube y reproductor de vídeo animado integrado (además de botón opcional `Tu MP4` para cargar un vídeo local).
- **Cliente DragonShield VPN**: selección de protocolo (`PPTP`, `WireGuard`, `OpenVPN TCP 443`, `SoftEther HTTPS 443`), interruptor de **Ofuscación (Stealth / stunnel)** y elección de servidor (Tokio, Hong Kong, EE. UU. saturado y EE. UU. con IP bloqueada por Netflix).
- **Topología en vivo**: diagrama animado de **Acceso Remoto (Cliente-Servidor)** mostrando el túnel cifrado frente al GFW (DPI) y el tramo final por HTTPS estándar.

## Cómo ejecutar en local

```bash
npm install
npm run dev
```

Luego abre `http://localhost:5173/` en tu navegador.
