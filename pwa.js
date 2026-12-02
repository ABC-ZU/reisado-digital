
// Reisado Digital - Boa Hora, Piauí
// Gerenciamento do aplicativo PWA
// Desenvolvimento: Prof. Fábio Silva

let eventoInstalacao = null;

// Capturar a opção de instalação
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  eventoInstalacao = event;

  const botao = document.getElementById("btnInstalarPWA");

  if (botao) {
    botao.hidden = false;
  }
});

// Configurar o aplicativo
window.addEventListener("DOMContentLoaded", () => {

  const botao = document.getElementById("btnInstalarPWA");

  if (botao) {
    botao.hidden = !eventoInstalacao;

    botao.addEventListener("click", async () => {
      if (!eventoInstalacao) return;

      const evento = eventoInstalacao;
      eventoInstalacao = null;
      botao.hidden = true;

      try {
        await evento.prompt();

        const resultado = await evento.userChoice;

        if (resultado.outcome === "accepted") {
          console.log("Instalação aceita.");
        } else {
          console.log("Instalação recusada.");
        }

      } catch (erro) {
        console.error("Erro na instalação:", erro);
      }
    });
  }

  // Registrar o Service Worker
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("./sw.js")
      .then((registro) => {
        console.log(
          "Reisado Digital PWA registrado:",
          registro.scope
        );
      })
      .catch((erro) => {
        console.error("Erro no Service Worker:", erro);
      });
  }
});

// Aplicativo instalado
window.addEventListener("appinstalled", () => {
  eventoInstalacao = null;

  const botao = document.getElementById("btnInstalarPWA");

  if (botao) {
    botao.hidden = true;
  }

  console.log("Reisado Digital instalado.");
});
