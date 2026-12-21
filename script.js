// ============================================================
// CONFIGURAÇÃO DO CHECKOUT
// TEMPORÁRIO: botões levam para o WhatsApp (lista de espera).
// Quando criar os produtos na Hotmart/Kiwify/Eduzz, troque os links abaixo.
// ============================================================
const WHATSAPP_NUMBER = "5585988587576";

const CHECKOUT_LINKS = {
  "time-agentico": "",
  "java-ia": "",
  "mobile-ia": "",
  "mcp-pratica": "",
  combo: "",
};

function getCheckoutUrl(courseKey, courseTitle) {
  if (courseKey && CHECKOUT_LINKS[courseKey]) {
    return CHECKOUT_LINKS[courseKey];
  }
  const msg = courseTitle
    ? `Olá! Quero entrar na lista de espera do curso: ${courseTitle}.`
    : "Olá! Quero entrar na lista de espera dos cursos de Engenharia com IA.";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  // Atualiza todos os botões de checkout
  document.querySelectorAll(".js-checkout").forEach((btn) => {
    const key = btn.dataset.course || "time-agentico";
    const title = btn.dataset.title || document.title.split("—")[0].trim();
    btn.setAttribute("href", getCheckoutUrl(key, title));
    btn.setAttribute("target", "_blank");
    btn.setAttribute("rel", "noopener noreferrer");
  });

  // Accordion (grade curricular e FAQ)
  document.querySelectorAll(".acc-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".acc-item");
      const isOpen = item.classList.contains("open");
      item.classList.toggle("open", !isOpen);
      const icon = trigger.querySelector(".acc-plus");
      if (icon) icon.textContent = isOpen ? "+" : "−";
    });
  });

  // Ano automático no rodapé
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  startSimulation();
  initReveal();
  initCardSpotlight();
});

// Elementos .reveal aparecem ao entrar na tela
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 80}ms`;
    observer.observe(el);
  });
}

// Brilho dos cards de vidro acompanha o mouse
function initCardSpotlight() {
  document.querySelectorAll(".glass-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });
}

// ============================================================
// SIMULAÇÃO DO TIME AGÊNTICO (hero)
// ============================================================
const SIM_SCRIPT = [
  [
    '<span class="o">$</span> orquestrador --ideia "exportar extrato em PDF"',
    '<span class="o">›</span> tipo: ideia sem card → fluxo completo (5 agentes)',
    '<span class="o">›</span> gates + aprovação humana ativados',
  ],
  [
    '<span class="p">$</span> po-agent --ideia "exportar extrato em PDF"',
    "› história gerada: Como cliente, quero exportar...",
    '<span class="ok">✓</span> 4 critérios de aceite · INVEST validado',
  ],
  [
    '<span class="p">$</span> refinador --card PROJ-142',
    '<span class="warn">!</span> borda: extrato vazio e período &gt; 12 meses',
    '<span class="ok">✓</span> estimativa: M · 2 perguntas ao PO',
  ],
  [
    '<span class="p">$</span> arquiteto --plano PROJ-142',
    "› impacto: api-extrato, spa-cliente (2 repos)",
    '<span class="ok">✓</span> contrato GET /extratos/{id}/pdf definido',
  ],
  [
    '<span class="p">$</span> dev-agent && qa-agent --aceite PROJ-142',
    "› 6 arquivos alterados · 14 testes criados",
    '<span class="ok">✓</span> testes: 14 passed · cobertura 87%',
  ],
  [
    '<span class="p">$</span> revisor-mr --mr !318',
    "› diff × card × checklist: 12/12 itens",
    '<span class="ok">✓ MR pronto para revisão humana</span>',
  ],
];

function startSimulation() {
  const steps = document.querySelectorAll(".step[data-step]");
  const terminal = document.getElementById("sim-terminal");
  const bar = document.getElementById("sim-bar");
  const status = document.getElementById("sim-status");
  if (!steps.length || !terminal || !bar || !status) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const MAX_LINES = 6;

  const addLine = async (html) => {
    const line = document.createElement("div");
    line.className = "sim-line";
    terminal.appendChild(line);

    // efeito de digitação só no texto, mantendo as tags coloridas
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const plain = tmp.textContent;
    for (let i = 1; i <= plain.length; i += 2) {
      line.innerHTML = escapeHtml(plain.slice(0, i)) + '<span class="cursor"></span>';
      await wait(14);
    }
    line.innerHTML = html;

    while (terminal.children.length > MAX_LINES) terminal.firstChild.remove();
  };

  const replay = document.getElementById("sim-replay");
  let running = false;

  const run = async () => {
    if (running) return;
    running = true;
    if (replay) replay.hidden = true;

    terminal.innerHTML = "";
    steps.forEach((s) => s.classList.remove("active", "done", "coordinating"));
    bar.style.width = "0%";
    status.classList.remove("ready");
    status.innerHTML = '<span class="pulse"></span>executando';

    for (let i = 0; i < steps.length; i++) {
      steps[i].classList.add("active");
      for (const html of SIM_SCRIPT[i]) {
        await addLine(html);
        await wait(350);
      }
      steps[i].classList.remove("active");
      // o orquestrador fica coordenando enquanto os agentes trabalham
      steps[i].classList.add(i === 0 ? "coordinating" : "done");
      bar.style.width = `${((i + 1) / steps.length) * 100}%`;
      await wait(300);
    }

    steps[0].classList.remove("coordinating");
    steps[0].classList.add("done");
    await addLine('<span class="o">$</span> orquestrador: 5/5 gates aprovados · aguardando revisão humana');
    status.classList.add("ready");
    status.innerHTML = '<span class="pulse"></span>MR pronto';

    running = false;
    if (replay) replay.hidden = false;
  };

  if (replay) replay.addEventListener("click", run);

  // só roda quando a simulação aparece na tela
  if (!("IntersectionObserver" in window)) {
    run();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        run();
      }
    },
    { threshold: 0.3 }
  );
  observer.observe(terminal);
}

function escapeHtml(str) {
  return str.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
