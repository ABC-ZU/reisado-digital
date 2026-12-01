
// REISADO DIGITAL - BOA HORA, PIAUÍ
// Google Analytics e consentimento de cookies

(function () {
    "use strict";

    const ID_ANALYTICS = "G-S2EESYW3X2";
    const CHAVE = "reisado_consentimento_analytics";
    let analyticsAtivo = false;

    // Não executar no painel administrativo,
    // na página de redirecionamento ou em iframes.
    const pagina = location.pathname.split("/").pop();

    if (
        pagina === "admin.html" ||
        pagina === "index.html" ||
        pagina === "" ||
        window.self !== window.top
    ) {
        return;
    }

    function lerPreferencia() {
        try {
            return localStorage.getItem(CHAVE);
        } catch (erro) {
            return null;
        }
    }

    function salvarPreferencia(valor) {
        try {
            localStorage.setItem(CHAVE, valor);
        } catch (erro) {
            console.warn("Preferência não armazenada.");
        }
    }

    function iniciarAnalytics() {
        if (analyticsAtivo) return;

        analyticsAtivo = true;

        window["ga-disable-" + ID_ANALYTICS] = false;
        window.dataLayer = window.dataLayer || [];

        window.gtag = function () {
            window.dataLayer.push(arguments);
        };

        gtag("consent", "default", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        gtag("js", new Date());

        gtag("config", ID_ANALYTICS, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_path: "/reisado-digital/",
            cookie_expires: 15552000
        });

        const script = document.createElement("script");

        script.async = true;
        script.src =
            "https://www.googletagmanager.com/gtag/js?id=" +
            ID_ANALYTICS;

        document.head.appendChild(script);
    }

    function removerCookiesAnalytics() {
        document.cookie.split(";").forEach(function (cookie) {
            const nome = cookie.split("=")[0].trim();

            if (nome === "_ga" || nome.startsWith("_ga_")) {
                document.cookie =
                    nome + "=; Max-Age=0; path=/reisado-digital/";
            }
        });
    }

    function mostrarAviso() {
        if (document.getElementById("reisado-cookies")) return;

        const aviso = document.createElement("section");

        aviso.id = "reisado-cookies";
        aviso.setAttribute("aria-label", "Preferências de cookies");

        aviso.innerHTML = `
            <h3>Sua privacidade é importante</h3>

            <p>
                O Reisado Digital utiliza cookies opcionais
                de análise para conhecer o alcance do portal
                e melhorar a experiência dos visitantes.
                Você pode aceitar ou recusar.
            </p>

            <a href="./privacidade.html">
                Política de Privacidade
            </a>

            <div class="reisado-cookie-acoes">
                <button id="reisado-aceitar" type="button">
                    Aceitar
                </button>

                <button id="reisado-recusar" type="button">
                    Recusar
                </button>
            </div>
        `;

        document.body.appendChild(aviso);

        document.getElementById("reisado-aceitar")
            .addEventListener("click", function () {
                salvarPreferencia("aceito");
                aviso.remove();
                iniciarAnalytics();
            });

        document.getElementById("reisado-recusar")
            .addEventListener("click", function () {
                salvarPreferencia("recusado");

                window["ga-disable-" + ID_ANALYTICS] = true;

                if (typeof window.gtag === "function") {
                    gtag("consent", "update", {
                        analytics_storage: "denied"
                    });
                }

                removerCookiesAnalytics();
                aviso.remove();

                if (analyticsAtivo) {
                    location.reload();
                }
            });
    }

    function adicionarEstilos() {
        const estilo = document.createElement("style");

        estilo.textContent = `
            #reisado-cookies {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                width: calc(100% - 32px);
                max-width: 650px;
                box-sizing: border-box;
                background: #50091c;
                color: #ffffff;
                border: 2px solid #e9ba4e;
                border-radius: 14px;
                padding: 22px;
                z-index: 99999;
                box-shadow: 0 5px 25px rgba(0,0,0,.30);
                font-family: Arial, sans-serif;
            }

            #reisado-cookies h3 {
                color: #e9ba4e;
                font-size: 19px;
                margin: 0 0 12px;
            }

            #reisado-cookies p {
                font-size: 14px;
                line-height: 1.6;
                margin: 0 0 10px;
                color: #ffffff;
            }

            #reisado-cookies a {
                color: #e9ba4e;
                font-size: 13px;
                text-decoration: underline;
            }

            .reisado-cookie-acoes {
                display: flex;
                gap: 12px;
                margin-top: 18px;
                flex-wrap: wrap;
            }

            .reisado-cookie-acoes button {
                flex: 1;
                padding: 12px 18px;
                border: 1px solid #e9ba4e;
                border-radius: 8px;
                font-size: 14px;
                font-weight: bold;
                cursor: pointer;
                background: #e9ba4e;
                color: #50091c;
            }

            #reisado-preferencias {
                display: block;
                margin: 12px auto;
                padding: 8px 14px;
                background: transparent;
                color: inherit;
                border: 1px solid currentColor;
                border-radius: 6px;
                font-size: 12px;
                cursor: pointer;
            }
        `;

        document.head.appendChild(estilo);
    }

    function configurarPreferencias() {
        const botao = document.createElement("button");

        botao.id = "reisado-preferencias";
        botao.type = "button";
        botao.textContent = "Preferências de cookies";

        botao.addEventListener("click", mostrarAviso);

        const rodape = document.querySelector("footer");

        if (rodape) {
            rodape.appendChild(botao);
        } else {
            document.body.appendChild(botao);
        }
    }

    function iniciar() {
        adicionarEstilos();
        configurarPreferencias();

        const preferencia = lerPreferencia();

        if (preferencia === "aceito") {
            iniciarAnalytics();
        } else if (preferencia !== "recusado") {
            mostrarAviso();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }

})();

