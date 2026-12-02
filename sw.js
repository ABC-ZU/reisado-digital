
// Reisado Digital - Boa Hora, Piauí
// Service Worker - Versão 1.0
// Desenvolvimento: Prof. Fábio Silva

const CACHE_PREFIX =
  "reisado-digital-" +
  new URL(self.registration.scope).pathname +
  "-";

const CACHE_NAME = CACHE_PREFIX + "v1";

const ARQUIVOS = [
  "./icone-boi-reisado.png",
  "./emoji-reisado.png"
];

// Instalação do Service Worker
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ARQUIVOS.map((arquivo) => cache.add(arquivo))
      );
    })
  );
});

// Limpeza de versões antigas do cache
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((nomes) => {
      return Promise.all(
        nomes
          .filter((nome) =>
            nome.startsWith(CACHE_PREFIX) &&
            nome !== CACHE_NAME
          )
          .map((nome) => caches.delete(nome))
      );
    }).then(() => self.clients.claim())
  );
});

// Gerenciamento das solicitações
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Não interferir em gravações ou serviços externos
  if (request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(self.registration.scope)) return;

  // Não armazenar administração ou Analytics
  if (
    url.pathname.endsWith("/admin.html") ||
    url.pathname.endsWith("/analytics.js")
  ) {
    return;
  }

  // Páginas públicas: priorizar a internet
  const paginas = [
    "index.html",
    "inicio.html",
    "bois.html",
    "mapa.html",
    "agenda.html",
    "memoria.html",
    "guia.html",
    "privacidade.html"
  ];

  const arquivo = url.pathname.split("/").pop();

  if (
    request.mode === "navigate" &&
    (paginas.includes(arquivo) || arquivo === "")
  ) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          `<!DOCTYPE html>
          <html lang="pt-BR">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                  content="width=device-width, initial-scale=1">
            <title>Reisado Digital - Sem conexão</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                background: #f8f7f5;
                color: #50091c;
                text-align: center;
                padding: 40px 20px;
              }
              img {
                width: 130px;
                border-radius: 50%;
              }
              button {
                background: #850c29;
                color: white;
                border: none;
                border-radius: 10px;
                padding: 15px 25px;
                font-size: 16px;
                cursor: pointer;
              }
              footer {
                margin-top: 40px;
                font-size: 14px;
              }
            </style>
          </head>
          <body>
            <img src="${self.registration.scope}icone-boi-reisado.png"
                 alt="Reisado Digital">
            <h1>Reisado Digital</h1>
            <h2>Você está sem conexão</h2>
            <p>Conecte-se à internet para consultar
            os bois, a agenda e os conteúdos culturais
            atualizados.</p>
            <button onclick="location.reload()">
              Tentar novamente
            </button>
            <footer>
              Boa Hora - Piauí
              <p>Tecnologia, fé, cultura e tradição</p>
              <p>Prof. Fábio Silva</p>
            </footer>
          </body>
          </html>`,
          {
            status: 503,
            headers: {
              "Content-Type": "text/html; charset=UTF-8",
              "Cache-Control": "no-store"
            }
          }
        );
      })
    );
    return;
  }

  // Cache apenas das imagens locais autorizadas
  const imagemAutorizada = ARQUIVOS.some(
    (arquivo) =>
      new URL(arquivo, self.registration.scope).href === url.href
  );

  if (imagemAutorizada) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const salvo = await cache.match(request);

        if (salvo) return salvo;

        const resposta = await fetch(request);

        if (resposta.ok) {
          await cache.put(request, resposta.clone());
        }

        return resposta;
      })
    );
  }
});
