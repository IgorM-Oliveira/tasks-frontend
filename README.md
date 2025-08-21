# Frontend — Vue 2.7 + Vite (SPA)

SPA separada, consumindo a API Laravel via **JWT**. Usa **Vite** com **proxy** para `/api`, evitando CORS.

## Requisitos
- Node 18+ e npm

## Setup
```bash
cp .env.example .env
npm install
npm run dev
# http://localhost:5173
```

`.env.example`:
```bash
BACKEND_URL=http://localhost
```

## Proxy do Vite
`vite.config.js`:
```js
import { defineConfig } from 'vite';
import vue2 from '@vitejs/plugin-vue2';

const BACKEND = process.env.BACKEND_URL || 'http://localhost';

export default defineConfig({
  plugins: [vue2()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true }
    }
  }
});
```

No código do front use `baseURL: '/api'` (o Vite encaminha para o Laravel).

---

## Estrutura sugerida
```
src/
  api/axios.js          # axios com interceptor JWT/refresh
  components/AppHeader.vue
  views/Login.vue
  views/TasksList.vue   # filtros + paginação (via query ?page= & filtros)
  views/TaskForm.vue
  router.js             # guarda rotas e proteção (requiresAuth)
  App.vue
  main.js
assets/styles.css
```

### Autenticação
- Token salvo em `localStorage`.
- Interceptor tenta `POST /api/auth/refresh` ao receber **401**; se falhar, redireciona para `/login`.

### Paginação e filtros
- Construa a request com `?page=` e filtros; **não** use links absolutos da paginação do Laravel (evita CORS).

---

## Build
```bash
npm run build
npm run preview
```
Sirva `dist/` via Nginx/CDN.

---

## Fluxo esperado (com backend ativo)
1) Login (`/login`) com `alice@acme.test / secret123` (seeders de demo).
2) Criar tarefa e filtrar por `status`/`priority`.
3) Concluir/excluir.
4) Logout e login com `bob@beta.test` → lista muda (isolamento multi-tenant).

---

## Problemas comuns
- **CORS**: use o **proxy** do Vite; se quiser bater direto no host/porta da API, habilite CORS no Laravel.
- **401**: confirme se o login retornou `access_token` e se o `Authorization: Bearer` está sendo enviado (interceptor faz isso após o login).
- **Paginação**: use `?page=` ao invés de `links.next/prev` absolutos do Laravel.
