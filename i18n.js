/* ═══════════════════════════════════════════════════════════════════════════
   i18n.js — internacionalização EN / PT / ES para o portfólio (site estático)

   COMO FUNCIONA
   • Cada página carrega este arquivo no <head> (síncrono), antes de tudo:
       <script src="i18n.js"></script>            (raiz)
       <script src="../i18n.js"></script>         (páginas em cases/)
   • No HTML, marque o que deve ser traduzido:
       data-i18n="chave"           → troca o texto (textContent)
       data-i18n-html="chave"      → troca conteúdo com marcação interna (innerHTML)
       data-i18n-attr="alt:chave|aria-label:outra"  → troca atributos
   • O <title> e a <meta name="description"> usam as chaves "<pagina>.meta.title"
     e "<pagina>.meta.description" — defina data-i18n-page no <html> ou <body>.
   • O switcher EN · PT · ES é injetado automaticamente dentro de .nav-links
     (ou .nav-inner) e em qualquer <span class="lang-switch-slot"></span>
     (usado no rodapé).

   COMO EDITAR AS TRADUÇÕES
   • Tudo fica no objeto STRINGS abaixo. Cada chave tem { en, pt, es } lado a lado.
   • Mudou o texto PT? Atualize en e es na MESMA entrada. Um `git diff` neste
     arquivo mostra exatamente o que mudou e o que falta.

   LIMITAÇÃO CONHECIDA
   • A troca é no cliente: o Google indexa a página no idioma padrão (EN).
     Para um portfólio isso costuma ser aceitável (tráfego vem de link direto).
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var LANGS = ["en", "pt", "es"];
  var DEFAULT = "en";
  var STORE_KEY = "lang";

  /* ════════════════════════ DICIONÁRIO ════════════════════════
     Chaves no formato "<pagina>.<secao>.<campo>".
     "common.*" é usado em todas as páginas. */
  var STRINGS = {

    /* ─────────── COMUM (nav / rodapé) ─────────── */
    "common.nav.role": {
      en: "Product designer UX UI",
      pt: "Designer de Produto UX UI",
      es: "Diseñador de Producto UX UI"
    },
    "common.nav.works": { en: "Works", pt: "Trabalhos", es: "Trabajos" },
    "common.nav.about": { en: "About", pt: "Sobre", es: "Acerca" },
    "common.nav.contact": { en: "Contact", pt: "Contato", es: "Contacto" },
    "common.nav.menu": { en: "Menu", pt: "Menu", es: "Menú" },
    "common.footer.rights": {
      en: "© 2026 João Abdalla. All rights reserved.",
      pt: "© 2026 João Abdalla. Todos os direitos reservados.",
      es: "© 2026 João Abdalla. Todos los derechos reservados."
    },

    /* ─────────── HOME (index.html) ─────────── */
    "home.meta.title": {
      en: "João Abdalla, Senior Product Designer · UX/UI",
      pt: "João Abdalla, Designer de Produto Sênior · UX/UI",
      es: "João Abdalla, Diseñador de Producto Senior · UX/UI"
    },
    "home.meta.description": {
      en: "Designer who builds and operates AI systems for the design process. Remote from Brazil, working with US & EU teams.",
      pt: "Designer que constrói e opera sistemas de IA para o processo de design. Remoto do Brasil, trabalhando com times dos EUA, LATAM e da Europa.",
      es: "Diseñador que construye y opera sistemas de IA para el proceso de diseño. Remoto desde Brasil, trabajando con equipos de EE. UU. y Europa."
    },
    /* Título do hero fica em inglês em todos os idiomas: a versão traduzida
       quebra em 3 linhas e fica ruim. "Senior Product Designer" já funciona
       como marca/cargo internacional. */
    "home.hero.title": {
      en: 'UX UI <span class="sep">•</span> AI Builder',
      pt: 'UX UI <span class="sep">•</span> AI Builder',
      es: 'UX UI <span class="sep">•</span> AI Builder'
    },
    "home.hero.word": { en: "Product Designer", pt: "Product Designer", es: "Product Designer" },
    "home.hero.headline": {
      en: 'Designer who builds and operates<br>AI systems for <em>the design process</em>',
      pt: 'Designer que constrói e opera<br>sistemas de IA para <em>o processo de design</em>',
      es: 'Diseñador que construye y opera<br>sistemas de IA para <em>el proceso de diseño</em>'
    },
    "home.hero.sub": {
      en: "Designer who builds and operates AI systems for the design process.",
      pt: "Designer que constrói e opera sistemas de IA para o processo de design.",
      es: "Diseñador que construye y opera sistemas de IA para el proceso de diseño."
    },
    "home.hero.meta": {
      en: 'Remote from <b>Brazil</b>, working with <b>US &amp; EU</b> teams',
      pt: 'Remoto do <b>Brasil</b>, trabalhando com times dos <b>EUA e da Europa</b>',
      es: 'Remoto desde <b>Brasil</b>, trabajando con equipos de <b>EE. UU. y Europa</b>'
    },
    "home.hero.cta": {
      en: "View Case Studies",
      pt: "Ver estudos de caso",
      es: "Ver casos de estudio"
    },

    "home.mock.jala.aria": {
      en: "Bring Jalasoft to front",
      pt: "Trazer Jalasoft para a frente",
      es: "Traer Jalasoft al frente"
    },
    "home.mock.jala.alt": {
      en: "Jalasoft: brand and web redesign, shown in browser",
      pt: "Jalasoft: redesenho de marca e web, exibido no navegador",
      es: "Jalasoft: rediseño de marca y web, mostrado en el navegador"
    },
    "home.mock.quero.aria": {
      en: "Bring Quero Simulados to front",
      pt: "Trazer Quero Simulados para a frente",
      es: "Traer Quero Simulados al frente"
    },
    "home.mock.quero.alt": {
      en: "Quero Simulados: exam practice platform, shown in browser",
      pt: "Quero Simulados: plataforma de simulados, exibida no navegador",
      es: "Quero Simulados: plataforma de simulacros de examen, mostrada en el navegador"
    },
    "home.mock.valt.aria": {
      en: "Open the Valt case study",
      pt: "Abrir o estudo de caso da Valt",
      es: "Abrir el caso de estudio de Valt"
    },
    "home.mock.valt.alt": {
      en: "Valt: private markets platform, shown in browser",
      pt: "Valt: plataforma de mercados privados, exibida no navegador",
      es: "Valt: plataforma de mercados privados, mostrada en el navegador"
    },
    "home.mock.zack.aria": {
      en: "Bring Zack to front",
      pt: "Trazer Zack para a frente",
      es: "Traer Zack al frente"
    },
    "home.mock.zack.alt": {
      en: "Zack: appointments and reports tool, shown in browser",
      pt: "Zack: ferramenta de agendamentos e relatórios, exibida no navegador",
      es: "Zack: herramienta de citas e informes, mostrada en el navegador"
    },
    "home.mock.valt.cap": {
      en: "Private markets platform",
      pt: "Plataforma de mercados privados",
      es: "Plataforma de mercados privados"
    },
    "home.mock.quero.cap": {
      en: "Performance for public service exams",
      pt: "Performance para concursos públicos",
      es: "Rendimiento para oposiciones"
    },
    "home.mock.sf.aria": {
      en: "Bring signFlow to front",
      pt: "Trazer signFlow para a frente",
      es: "Traer signFlow al frente"
    },
    "home.mock.sf.alt": {
      en: "signFlow: document-signing tool, shown in browser",
      pt: "signFlow: ferramenta de assinatura de documentos, exibida no navegador",
      es: "signFlow: herramienta de firma de documentos, mostrada en el navegador"
    },
    "home.mock.sf.cap": {
      en: "In-house document signing that replaced DocuSign",
      pt: "Assinatura de documentos própria que substituiu o DocuSign",
      es: "Firma de documentos propia que sustituyó a DocuSign"
    },
    "home.mock.jala.cap": {
      en: "Design system: web, BPM, Planning Poker & Elearn App",
      pt: "Design system: web, BPM, Planning Poker e Elearn App",
      es: "Design system: web, BPM, Planning Poker y Elearn App"
    },
    "home.mock.zack.cap": {
      en: "Appointments & reports",
      pt: "Agendamentos e relatórios",
      es: "Citas e informes"
    },
    "home.mock.qcon.aria": {
      en: "Open the Qconcursos case study",
      pt: "Abrir o estudo de caso da Qconcursos",
      es: "Abrir el caso de estudio de Qconcursos"
    },
    "home.mock.qcon.alt": {
      en: "Qconcursos: platform homepage, shown in browser",
      pt: "Qconcursos: página inicial da plataforma, exibida no navegador",
      es: "Qconcursos: página de inicio de la plataforma, mostrada en el navegador"
    },

    "home.stat.users": {
      en: "Users on the platform",
      pt: "Usuários na plataforma",
      es: "Usuarios en la plataforma"
    },
    "home.stat.acq": {
      en: "Acquisition by Yduqs Group",
      pt: "Aquisição pelo Grupo Yduqs",
      es: "Adquisición por el Grupo Yduqs"
    },
    "home.stat.onb": {
      en: "Faster onboarding, MBA",
      pt: "Onboarding mais rápido, MBA",
      es: "Onboarding más rápido, MBA"
    },
    "home.stat.exp": {
      en: "Years of experience",
      pt: "Anos de experiência",
      es: "Años de experiencia"
    },

    "home.work.label": {
      en: "Selected work",
      pt: "Trabalhos selecionados",
      es: "Trabajos seleccionados"
    },
    "home.work.title": {
      en: 'Results that made a <em>difference</em>',
      pt: 'Resultados que fizeram a <em>diferença</em>',
      es: 'Resultados que marcaron la <em>diferencia</em>'
    },
    "home.work.prev": { en: "Previous case", pt: "Caso anterior", es: "Caso anterior" },
    "home.work.next": { en: "Next case", pt: "Próximo caso", es: "Caso siguiente" },
    "home.work.viewCase": { en: "View case", pt: "Ver case", es: "Ver caso" },
    "home.work.more.hint": { en: "More projects", pt: "Mais projetos", es: "Más proyectos" },
    "home.work.more.name": { en: "See more projects", pt: "Ver mais projetos", es: "Ver más proyectos" },
    "home.work.more.link": { en: "Show all cases", pt: "Mostrar todos os cases", es: "Mostrar todos los casos" },

    /* ─────────── TEASER: SISTEMA DE IA ─────────── */
    "home.aisys.label": {
      en: "The system",
      pt: "O sistema",
      es: "El sistema"
    },
    "home.aisys.title": {
      en: 'How I design with AI <em>today</em>',
      pt: 'Como eu projeto com IA <em>hoje</em>',
      es: 'Cómo diseño con IA <em>hoy</em>'
    },
    "home.aisys.sub": {
      en: "I don't use AI to replace creative direction. I built a system of specialised agents, and I work as the orchestrator, <b>curating every decision</b> in the process.",
      pt: "Não uso IA pra substituir direção criativa. Construí um sistema de agentes especializados, e atuo como orquestrador, <b>curando cada decisão</b> do processo.",
      es: "No uso IA para reemplazar la dirección creativa. Construí un sistema de agentes especializados, y actúo como orquestador, <b>curando cada decisión</b> del proceso."
    },
    "home.aisys.cta": {
      en: "See the full system →",
      pt: "Ver o sistema completo →",
      es: "Ver el sistema completo →"
    },
    "home.aisys.tag": {
      en: "Orchestrator",
      pt: "Orquestrador",
      es: "Orquestador"
    },
    "home.gal.label": { en: "Archive", pt: "Arquivo", es: "Archivo" },
    "home.gal.title": {
      en: 'More <em>work</em>',
      pt: 'Mais <em>trabalhos</em>',
      es: 'Más <em>trabajos</em>'
    },
    "home.gal.prev": { en: "Previous", pt: "Anterior", es: "Anterior" },
    "home.gal.next": { en: "Next", pt: "Próximo", es: "Siguiente" },
    "home.gal.close": { en: "Close", pt: "Fechar", es: "Cerrar" },
    "home.gal.t.dating": { en: "Dating app", pt: "App de relacionamento", es: "App de citas" },
    "home.gal.t.product": { en: "Product design", pt: "Design de produto", es: "Diseño de producto" },
    "home.gal.t.website": { en: "Website design", pt: "Design de site", es: "Diseño de sitio web" },
    "home.gal.t.redesign": { en: "Website redesign", pt: "Redesign de site", es: "Rediseño de sitio web" },
    "home.gal.t.mobile": { en: "Mobile app", pt: "App mobile", es: "App móvil" },
    "home.gal.t.platform": { en: "Platform redesign", pt: "Redesign de plataforma", es: "Rediseño de plataforma" },
    "home.gal.t.elearn": { en: "E-learning app", pt: "App de e-learning", es: "App de e-learning" },
    "home.gal.t.landing": { en: "Landing page", pt: "Landing page", es: "Landing page" },
    "home.gal.t.course": { en: "Course page", pt: "Página de curso", es: "Página de curso" },
    "home.gal.t.testing": { en: "Test automation platform", pt: "Plataforma de automação de testes", es: "Plataforma de automatización de pruebas" },
    "home.aisys.b1": {
      en: "Context & direction",
      pt: "Contexto e direção",
      es: "Contexto y dirección"
    },
    "home.aisys.b2": {
      en: "Specialised agents",
      pt: "Agentes especializados",
      es: "Agentes especializados"
    },
    "home.aisys.b3": {
      en: "Curation & delivery",
      pt: "Curadoria e entrega",
      es: "Curaduría y entrega"
    },

    "home.card1.alt": {
      en: "QConcursos: cascading question filter, live product screenshot",
      pt: "QConcursos: filtro de questões em cascata, captura do produto real",
      es: "QConcursos: filtro de preguntas en cascada, captura del producto real"
    },
    "home.card1.name": {
      en: "The Filter Behind the Growth",
      pt: "O filtro por trás do crescimento",
      es: "El filtro detrás del crecimiento"
    },
    "home.card1.desc": {
      en: "A 12-field cascading filter that turned a 605K-question database into a usable product, and a pricing call that quietly added R$27M a year.",
      pt: "Um filtro em cascata de 12 campos que transformou um banco de 605 mil questões em um produto usável, e uma decisão de precificação que somou R$27M por ano de forma discreta.",
      es: "Un filtro en cascada de 12 campos que convirtió una base de 605 mil preguntas en un producto usable, y una decisión de precios que sumó R$27M al año de forma discreta."
    },
    "home.card1.tag1": { en: "Edtech", pt: "Edtech", es: "Edtech" },
    "home.card1.tag2": { en: "Filtering UX", pt: "UX de filtros", es: "UX de filtrado" },
    "home.card1.tag3": { en: "Pricing", pt: "Precificação", es: "Precios" },
    "home.card1.link": {
      en: "Part of the R$208M acquisition",
      pt: "Parte da aquisição de R$208M",
      es: "Parte de la adquisición de R$208M"
    },

    "home.card2.alt": {
      en: "BPM Platform Redesign: admin task view",
      pt: "Plataforma BPM: visão de tarefas do administrador",
      es: "Plataforma BPM: vista de tareas del administrador"
    },
    "home.card2.name": {
      en: "Hiring & Transfers Management",
      pt: "Gestão de contratações e transferências",
      es: "Gestión de contrataciones y traslados"
    },
    "home.card2.desc": {
      en: "Turning the raw Jalasoft portal into a process-first tool for hiring, transfers and disassociation across units.",
      pt: "Transformar o portal Jalasoft bruto em uma ferramenta orientada a processos para contratação, transferências e desligamentos entre unidades.",
      es: "Convertir el portal Jalasoft en bruto en una herramienta orientada a procesos para contratación, traslados y desvinculación entre unidades."
    },
    "home.card2.tag1": { en: "Enterprise", pt: "Corporativo", es: "Corporativo" },
    "home.card2.tag2": { en: "Process Platform", pt: "Plataforma de Processos", es: "Plataforma de Procesos" },
    "home.card2.link": {
      en: "Redesigned end to end",
      pt: "Redesenhado de ponta a ponta",
      es: "Rediseñado de punta a punta"
    },

    "home.card3.alt": {
      en: "Valt Network: product design",
      pt: "Valt Network: design de produto",
      es: "Valt Network: diseño de producto"
    },
    "home.card3.name": { en: "Valt Network", pt: "Valt Network", es: "Valt Network" },
    "home.card3.desc": {
      en: "Designing the professional layer for private-market investors and high-growth companies.",
      pt: "Desenhar a camada profissional para investidores de mercado privado e empresas de alto crescimento.",
      es: "Diseñar la capa profesional para inversores de mercado privado y empresas de alto crecimiento."
    },
    "home.card3.tag1": { en: "Fintech", pt: "Fintech", es: "Fintech" },
    "home.card3.tag2": { en: "Social Product", pt: "Produto social", es: "Producto social" },
    "home.card3.tag3": { en: "0 → 1", pt: "0 → 1", es: "0 → 1" },
    "home.card3.link": {
      en: "Live product",
      pt: "Produto no ar",
      es: "Producto en vivo"
    },

    "home.card4.alt": {
      en: "My Benefits Advice: personalized plan-recommendation flow",
      pt: "My Benefits Advice: fluxo personalizado de recomendação de planos",
      es: "My Benefits Advice: flujo personalizado de recomendación de planes"
    },
    "home.card4.name": { en: "My Benefits Advice", pt: "My Benefits Advice", es: "My Benefits Advice" },
    "home.card4.desc": {
      en: "Health benefits platform with a personalized plan-recommendation engine for employees.",
      pt: "Plataforma de benefícios de saúde com um motor personalizado de recomendação de planos para funcionários.",
      es: "Plataforma de beneficios de salud con un motor personalizado de recomendación de planes para empleados."
    },
    "home.card4.tag1": { en: "Enterprise", pt: "Corporativo", es: "Corporativo" },
    "home.card4.tag2": { en: "Onboarding", pt: "Onboarding", es: "Onboarding" },
    "home.card4.tag3": { en: "Fintech", pt: "Fintech", es: "Fintech" },
    "home.card4.link": {
      en: "43% faster onboarding",
      pt: "Onboarding 43% mais rápido",
      es: "Onboarding un 43% más rápido"
    },

    "home.card13.alt": {
      en: "Quero Simulados: performance dashboard and mock exam screen",
      pt: "Quero Simulados: painel de desempenho e tela de simulado",
      es: "Quero Simulados: panel de rendimiento y pantalla de simulacro"
    },
    "home.card13.name": { en: "Quero Simulados", pt: "Quero Simulados", es: "Quero Simulados" },
    "home.card13.desc": {
      en: "A mock exam platform that lets students compare their performance before the real test.",
      pt: "Uma plataforma de simulados para o aluno comparar seu desempenho antes da prova de verdade.",
      es: "Una plataforma de simulacros para que el estudiante compare su desempeño antes del examen real."
    },
    "home.card13.tag1": { en: "Edtech", pt: "Edtech", es: "Edtech" },
    "home.card13.tag2": { en: "Product Design", pt: "Product Design", es: "Product Design" },
    "home.card13.tag3": { en: "10M+ Users", pt: "10M+ usuários", es: "10M+ usuarios" },
    "home.card13.link": { en: "Mock exams and rankings", pt: "Simulados e ranking", es: "Simulacros y ranking" },
    "home.card14.alt": {
      en: "Jalasoft: design system applied to the BPM portal login",
      pt: "Jalasoft: design system aplicado ao login do portal BPM",
      es: "Jalasoft: design system aplicado al login del portal BPM"
    },
    "home.card14.name": { en: "Jalasoft: design system", pt: "Jalasoft: design system", es: "Jalasoft: design system" },
    "home.card14.desc": {
      en: "From brand guideline to light/dark tokens, reused across several products.",
      pt: "Do brand guideline aos tokens light/dark, reaproveitado em vários produtos.",
      es: "Del brand guideline a los tokens light/dark, reutilizado en varios productos."
    },
    "home.card14.tag1": { en: "Design System", pt: "Design System", es: "Design System" },
    "home.card14.tag2": { en: "Tokens", pt: "Tokens", es: "Tokens" },
    "home.card14.tag3": { en: "Enterprise", pt: "Enterprise", es: "Enterprise" },
    "home.card14.link": { en: "One system, three platforms", pt: "Um sistema, três plataformas", es: "Un sistema, tres plataformas" },
    "home.card5.alt": {
      en: "Qconcursos: platform redesign",
      pt: "Qconcursos: redesenho da plataforma",
      es: "Qconcursos: rediseño de la plataforma"
    },
    "home.card5.name": { en: "Qconcursos", pt: "Qconcursos", es: "Qconcursos" },
    "home.card5.desc": {
      en: "From 600K to 10M: designing for scale at Brazil's largest exam-prep edtech.",
      pt: "De 600 mil a 10 milhões: desenhar para escala na maior edtech de preparação para concursos do Brasil.",
      es: "De 600 mil a 10 millones: diseñar para escala en la mayor edtech de preparación para oposiciones de Brasil."
    },
    "home.card5.tag1": { en: "Edtech", pt: "Edtech", es: "Edtech" },
    "home.card5.tag2": { en: "10M+ Users", pt: "10M+ usuários", es: "10M+ usuarios" },
    "home.card5.tag3": { en: "Team Lead", pt: "Líder de time", es: "Líder de equipo" },
    "home.card5.link": {
      en: "600K → 10M+ users",
      pt: "600 mil → 10M+ usuários",
      es: "600 mil → 10M+ usuarios"
    },

    "home.card6.alt": {
      en: "signFlow: proprietary document-signing tool built to replace DocuSign",
      pt: "signFlow: ferramenta própria de assinatura de documentos, criada para substituir o DocuSign",
      es: "signFlow: herramienta propia de firma de documentos, creada para sustituir a DocuSign"
    },
    "home.card6.name": { en: "signFlow", pt: "signFlow", es: "signFlow" },
    "home.card6.desc": {
      en: "A proprietary document-signing tool, built to replace DocuSign.",
      pt: "Ferramenta própria de assinatura de documentos, criada para substituir o DocuSign.",
      es: "Una herramienta propia de firma de documentos, creada para sustituir a DocuSign."
    },
    "home.card6.tag1": { en: "Enterprise", pt: "Corporativo", es: "Corporativo" },
    "home.card6.tag2": { en: "Document Signing", pt: "Assinatura de Documentos", es: "Firma de Documentos" },
    "home.card6.tag3": { en: "0 → 1", pt: "0 → 1", es: "0 → 1" },
    "home.card6.link": {
      en: "An in-house e-signature tool",
      pt: "Ferramenta interna de assinatura eletrônica",
      es: "Herramienta interna de firma electrónica"
    },

    "home.card7.alt": {
      en: "Planning Poker: redesign of an Agile estimation app",
      pt: "Planning Poker: redesign de um app de estimativa Agile",
      es: "Planning Poker: rediseño de una app de estimación Agile"
    },
    "home.card7.name": { en: "Planning Poker", pt: "Planning Poker", es: "Planning Poker" },
    "home.card7.desc": {
      en: "Redesigning an Agile estimation app to make it more intuitive, efficient and easy to use.",
      pt: "Redesign de um app de estimativa Agile para torná-lo mais intuitivo, eficiente e fácil de usar.",
      es: "Rediseño de una app de estimación Agile para hacerla más intuitiva, eficiente y fácil de usar."
    },
    "home.card7.tag1": { en: "Redesign", pt: "Redesign", es: "Rediseño" },
    "home.card7.tag2": { en: "Agile Tools", pt: "Ferramentas Agile", es: "Herramientas Agile" },
    "home.card7.tag3": { en: "Web + Mobile", pt: "Web + Mobile", es: "Web + Móvil" },
    "home.card7.link": {
      en: "Positive feedback from Agile teams",
      pt: "Feedback positivo dos times Agile",
      es: "Feedback positivo de los equipos Agile"
    },

    "home.card8.alt": {
      en: "Elearn App: learning platform for bootcamp students, teachers and admins",
      pt: "Elearn App: plataforma de aprendizado para alunos, professores e administradores de bootcamps",
      es: "Elearn App: plataforma de aprendizaje para estudiantes, profesores y administradores de bootcamps"
    },
    "home.card8.name": { en: "Elearn App", pt: "Elearn App", es: "Elearn App" },
    "home.card8.desc": {
      en: "One learning platform for students, teachers and admins at Jalasoft and Jala University bootcamps.",
      pt: "Uma plataforma de aprendizado para alunos, professores e administradores dos bootcamps da Jalasoft e da Jala University.",
      es: "Una plataforma de aprendizaje para estudiantes, profesores y administradores de los bootcamps de Jalasoft y Jala University."
    },
    "home.card8.tag1": { en: "Edtech", pt: "Edtech", es: "Edtech" },
    "home.card8.tag2": { en: "Product Design", pt: "Design de Produto", es: "Diseño de Producto" },
    "home.card8.tag3": { en: "0 → 1", pt: "0 → 1", es: "0 → 1" },
    "home.card8.link": {
      en: "Taught to 100+ students",
      pt: "Ensinado a mais de 100 alunos",
      es: "Enseñado a más de 100 estudiantes"
    },

    "home.card9.alt": {
      en: "AquaryU: astrology-based dating app where compatibility comes from synastry",
      pt: "AquaryU: app de namoro baseado em astrologia, em que a compatibilidade vem da sinastria",
      es: "AquaryU: app de citas basada en astrología, donde la compatibilidad viene de la sinastría"
    },
    "home.card9.name": { en: "AquaryU", pt: "AquaryU", es: "AquaryU" },
    "home.card9.desc": {
      en: "A dating app where compatibility comes from synastry, not swipes.",
      pt: "Um app de namoro em que a compatibilidade vem da sinastria, não do swipe.",
      es: "Una app de citas donde la compatibilidad viene de la sinastría, no del swipe."
    },
    "home.card9.tag1": { en: "Dating", pt: "Namoro", es: "Citas" },
    "home.card9.tag2": { en: "Mobile App", pt: "App mobile", es: "App móvil" },
    "home.card9.tag3": { en: "0 → 1", pt: "0 → 1", es: "0 → 1" },
    "home.card9.link": {
      en: "Concept to clickable prototype",
      pt: "Do conceito ao protótipo navegável",
      es: "Del concepto al prototipo navegable"
    },

    "home.card10.alt": {
      en: "Car Air Comfort: app to set the car temperature before the trip",
      pt: "Car Air Comfort: app para ajustar a temperatura do carro antes da viagem",
      es: "Car Air Comfort: app para ajustar la temperatura del auto antes del viaje"
    },
    "home.card10.name": { en: "Car Air Comfort", pt: "Car Air Comfort", es: "Car Air Comfort" },
    "home.card10.desc": {
      en: "An app that cools the car before you get in.",
      pt: "Um app que resfria o carro antes de você entrar.",
      es: "Una app que enfría el auto antes de que subas."
    },
    "home.card10.tag1": { en: "Mobile App", pt: "App mobile", es: "App móvil" },
    "home.card10.tag2": { en: "UX Research", pt: "Pesquisa UX", es: "Investigación UX" },
    "home.card10.tag3": { en: "Concept", pt: "Conceito", es: "Concepto" },
    "home.card10.link": {
      en: "From mind map to prototype",
      pt: "Do mapa mental ao protótipo",
      es: "Del mapa mental al prototipo"
    },

    "home.card14.alt": {
      en: "Lembrar & Florescer: date reminders that turn into flowers from a nearby florist",
      pt: "Lembrar & Florescer: lembretes de datas que viram flores de uma floricultura perto",
      es: "Lembrar & Florescer: recordatorios de fechas que se convierten en flores de una florería cercana"
    },
    "home.card14.name": { en: "Lembrar & Florescer", pt: "Lembrar & Florescer", es: "Lembrar & Florescer" },
    "home.card14.desc": {
      en: "An app that remembers the dates you care about and sends flowers from a nearby florist.",
      pt: "Um app que guarda as datas que importam e envia flores de uma floricultura perto.",
      es: "Una app que guarda las fechas que importan y envía flores de una florería cercana."
    },
    "home.card14.tag1": { en: "Mobile App", pt: "App mobile", es: "App móvil" },
    "home.card14.tag2": { en: "WhatsApp", pt: "WhatsApp", es: "WhatsApp" },
    "home.card14.tag3": { en: "Concept", pt: "Conceito", es: "Concepto" },
    "home.card14.link": {
      en: "Business plan to clickable prototype",
      pt: "Do plano de negócios ao protótipo",
      es: "Del plan de negocios al prototipo"
    },

    "home.card11.alt": {
      en: "Blueprint: workflow tool redesigned and built with Jala University students",
      pt: "Blueprint: ferramenta de fluxos redesenhada e construída com alunos da Jala University",
      es: "Blueprint: herramienta de flujos rediseñada y construida con alumnos de Jala University"
    },
    "home.card11.name": { en: "Blueprint", pt: "Blueprint", es: "Blueprint" },
    "home.card11.desc": {
      en: "A workflow tool redesigned with Dark Mode, Filters and Card View, built by final-semester students.",
      pt: "Uma ferramenta de fluxos redesenhada com Dark Mode, Filtros e Card View, construída por alunos do último semestre.",
      es: "Una herramienta de flujos rediseñada con Dark Mode, Filtros y Card View, construida por alumnos del último semestre."
    },
    "home.card11.tag1": { en: "Enterprise", pt: "Corporativo", es: "Corporativo" },
    "home.card11.tag2": { en: "Product Design", pt: "Design de Produto", es: "Diseño de Producto" },
    "home.card11.tag3": { en: "Mentoring", pt: "Mentoria", es: "Mentoría" },
    "home.card11.link": {
      en: "Led design for 60+ students",
      pt: "Liderei o design para 60+ alunos",
      es: "Lideré el diseño para 60+ alumnos"
    },

    "home.card12.alt": {
      en: "Zack: recurring meeting calendar with appointment details",
      pt: "Zack: calendário de reuniões recorrentes com os detalhes do agendamento",
      es: "Zack: calendario de reuniones recurrentes con los detalles de la cita"
    },
    "home.card12.name": { en: "Zack", pt: "Zack", es: "Zack" },
    "home.card12.desc": {
      en: "An internal tool to schedule recurring bootcamp classes and turn attendance into reports.",
      pt: "Uma ferramenta interna para agendar aulas recorrentes dos bootcamps e transformar a presença em relatórios.",
      es: "Una herramienta interna para agendar clases recurrentes de los bootcamps y convertir la asistencia en reportes."
    },
    "home.card12.tag1": { en: "Enterprise", pt: "Corporativo", es: "Corporativo" },
    "home.card12.tag2": { en: "Scheduling", pt: "Agendamento", es: "Agendamiento" },
    "home.card12.tag3": { en: "Web + Mobile", pt: "Web + Mobile", es: "Web + Mobile" },
    "home.card12.link": {
      en: "Scheduling recurring classes and meetings",
      pt: "Agendamento de aulas e reuniões recorrentes",
      es: "Programación de clases y reuniones recurrentes"
    },

    "home.testi.label": { en: "Testimonials", pt: "Depoimentos", es: "Testimonios" },
    "home.testi.title": {
      en: 'What people <em>are saying</em>',
      pt: 'O que as pessoas <em>estão dizendo</em>',
      es: 'Lo que dice <em>la gente</em>'
    },
    "home.testi.0.quote": {
      en: "João doesn’t just design, he raises the bar for everyone. As our UX and Figma educator, he’s trained dozens of LATAM engineers who now think in product.",
      pt: "O João não só desenha, ele eleva o nível de todo mundo. Como nosso educador de UX e Figma, treinou dezenas de engenheiros da América Latina que hoje pensam como gente de produto.",
      es: "João no solo diseña, eleva el nivel de todos. Como nuestro educador de UX y Figma, ha formado a decenas de ingenieros de Latinoamérica que hoy piensan en producto."
    },
    "home.testi.0.role": {
      en: "Academic Coordinator at Jala University",
      pt: "Coordenador Acadêmico na Jala University",
      es: "Coordinador Académico en Jala University"
    },
    "home.testi.1.quote": {
      en: "João’s redesign of our course page raised the bar for the whole product. Rigorous work that scaled to millions of users without missing a beat.",
      pt: "O redesenho da nossa página de cursos feito pelo João elevou o nível do produto inteiro. Um trabalho rigoroso que escalou para milhões de usuários sem falhar.",
      es: "El rediseño de nuestra página de cursos que hizo João elevó el nivel de todo el producto. Un trabajo riguroso que escaló a millones de usuarios sin un solo tropiezo."
    },
    "home.testi.1.role": {
      en: "Product Director at Qconcursos",
      pt: "Diretor de Produto na Qconcursos",
      es: "Director de Producto en Qconcursos"
    },
    "home.testi.2.quote": {
      en: "João built our design system from a brand guideline into a component library over a thousand people now build with daily.",
      pt: "O João transformou nosso guia de marca em um design system: uma biblioteca de componentes que mais de mil pessoas usam todos os dias.",
      es: "João convirtió nuestra guía de marca en un sistema de diseño: una biblioteca de componentes con la que más de mil personas trabajan a diario."
    },
    "home.testi.2.role": {
      en: "Development Engineer at Jalasoft",
      pt: "Engenheiro de Desenvolvimento na Jalasoft",
      es: "Ingeniero de Desarrollo en Jalasoft"
    },
    "home.testi.0.aria": {
      en: "Show testimonial from Orlando Campos",
      pt: "Mostrar depoimento de Orlando Campos",
      es: "Mostrar testimonio de Orlando Campos"
    },
    "home.testi.1.aria": {
      en: "Show testimonial from Bernard de Luna",
      pt: "Mostrar depoimento de Bernard de Luna",
      es: "Mostrar testimonio de Bernard de Luna"
    },
    "home.testi.2.aria": {
      en: "Show testimonial from Mauricio Salazar",
      pt: "Mostrar depoimento de Mauricio Salazar",
      es: "Mostrar testimonio de Mauricio Salazar"
    },

    "home.closing.kicker": {
      en: "No contracts. No queues. Just great design.",
      pt: "Sem contratos. Sem filas. Só design de verdade.",
      es: "Sin contratos. Sin colas. Solo buen diseño."
    },
    "home.closing.title": {
      en: 'Need a fresh direction <em>for the website in front of you?</em>',
      pt: 'Precisa de uma nova direção <em>para o site que está na sua frente?</em>',
      es: '¿Necesitas una nueva dirección <em>para el sitio que tienes delante?</em>'
    },
    "home.closing.cta": {
      en: "Start a conversation →",
      pt: "Começar uma conversa →",
      es: "Iniciar una conversación →"
    },
    "home.closing.waHref": {
      en: "https://wa.me/5561993734553?text=Hi%20Jo%C3%A3o%2C%20I%20want%20to%20talk%20about%20my%20product.",
      pt: "https://wa.me/5561993734553?text=Oi%20Jo%C3%A3o%2C%20quero%20falar%20sobre%20o%20meu%20produto.",
      es: "https://wa.me/5561993734553?text=Hola%20Jo%C3%A3o%2C%20quiero%20hablar%20sobre%20mi%20producto."
    },
    "home.closing.emailCopyAria": {
      en: "Copy email address",
      pt: "Copiar endereço de e-mail",
      es: "Copiar dirección de correo"
    },
    "home.closing.emailCopied": {
      en: "Copied!",
      pt: "Copiado!",
      es: "¡Copiado!"
    },

    /* ─────────── SOBRE (about.html) ─────────── */
    "about.meta.title": {
      en: "About | João Abdalla, Senior Product Designer · UX/UI",
      pt: "Sobre | João Abdalla, Designer de Produto Sênior · UX/UI",
      es: "Acerca | João Abdalla, Diseñador de Producto Senior · UX/UI"
    },
    "about.meta.description": {
      en: "Senior Product Designer shipping digital products across edtech, fintech, and enterprise SaaS. Based in Brazil, working remotely with US and EU teams.",
      pt: "Designer de Produto Sênior entregando produtos digitais em edtech, fintech e SaaS corporativo. Baseado no Brasil, trabalhando remotamente com times dos EUA, LATAM e da Europa.",
      es: "Diseñador de Producto Senior entregando productos digitales en edtech, fintech y SaaS corporativo. Radicado en Brasil, trabajando en remoto con equipos de EE. UU. y Europa."
    },
    "about.hero.label": { en: "About", pt: "Sobre", es: "Acerca" },
    "about.hero.title": {
      en: 'I design the screens <i>nobody wants to&nbsp;design.</i>',
      pt: 'Eu desenho as telas que <i>ninguém quer&nbsp;desenhar.</i>',
      es: 'Diseño las pantallas que <i>nadie quiere&nbsp;diseñar.</i>'
    },
    "about.hero.lede": {
      en: "Permissions, verification, admin portals, messy workflows. I turn them into products people actually trust.",
      pt: "Permissões, verificação, portais de admin, fluxos bagunçados. Eu transformo isso em produtos em que as pessoas realmente confiam.",
      es: "Permisos, verificación, portales de admin, flujos desordenados. Los convierto en productos en los que la gente realmente confía."
    },
    "about.hero.status": {
      en: "Available for remote collaboration",
      pt: "Disponível para colaboração remota",
      es: "Disponible para colaboración remota"
    },
    "about.hero.loc": {
      en: 'Based in <b>Brasília, Brazil</b>',
      pt: 'Baseado em <b>Brasília, Brasil</b>',
      es: 'Radicado en <b>Brasilia, Brasil</b>'
    },
    "about.hobby.chess.t": { en: "Challenge me at chess", pt: "Me desafie no xadrez", es: "Desafíame al ajedrez" },
    "about.hobby.chess.d": { en: "Let’s play on Chess.com", pt: "Vamos jogar no Chess.com", es: "Juguemos en Chess.com" },
    "about.badge.b.num": {
      en: '<i>10M+</i> users', pt: '<i>10M+</i> usuários', es: '<i>10M+</i> usuarios'
    },
    "about.badge.b.lab": {
      en: "Platform led at scale",
      pt: "Plataforma liderada em escala",
      es: "Plataforma liderada a escala"
    },
    "home.hobby.teach.t": { en: "I teach UX/UI & Figma", pt: "Ensino UX/UI e Figma", es: "Enseño UX/UI y Figma" },
    "home.hobby.teach.d": { en: "at Jala University", pt: "na Jala University", es: "en Jala University" },
    "about.portrait.caption": {
      en: '🎓 Teaching UX/UI &amp; Figma at <b>Jala University</b>',
      pt: '🎓 Ensino UX/UI e Figma na <b>Jala University</b>',
      es: '🎓 Enseño UX/UI y Figma en <b>Jala University</b>'
    },
    "about.stat.1": {
      en: "UX/UI, product strategy & front-end in one designer",
      pt: "UX/UI, estratégia de produto e front-end em um só designer",
      es: "UX/UI, estrategia de producto y front-end en un solo diseñador"
    },
    "about.stat.2": {
      en: "Registered users on Brazil's largest exam-prep platform",
      pt: "Usuários cadastrados na maior plataforma de preparação para concursos do Brasil",
      es: "Usuarios registrados en la mayor plataforma de preparación para oposiciones de Brasil"
    },
    "about.stat.3": {
      en: "Multi-role enterprise systems built from zero",
      pt: "Sistemas corporativos multiperfil construídos do zero",
      es: "Sistemas corporativos multiperfil construidos desde cero"
    },
    "about.stat.4": {
      en: "Designers & engineers trained at Jala University",
      pt: "Designers e engenheiros treinados na Jala University",
      es: "Diseñadores e ingenieros formados en Jala University"
    },
    "about.story.label": {
      en: "The long version", pt: "A versão longa", es: "La versión larga"
    },
    "about.story.title": {
      en: 'How I got <em>here</em>',
      pt: 'Como cheguei <em>até aqui</em>',
      es: 'Cómo llegué <em>hasta aquí</em>'
    },
    "about.ch1.name": { en: "Foundation", pt: "Base", es: "Base" },
    "about.ch1.text": {
      en: "I graduated in <b>2005</b> with a specialization in marketing and digital design, and since then I've worked across <b>UX/UI, product strategy, and front-end development</b>, designing products where the stakes are real: compliance, payroll, healthcare decisions, financial data.",
      pt: "Me formei em <b>2005</b> com especialização em marketing e design digital e, desde então, trabalhei entre <b>UX/UI, estratégia de produto e desenvolvimento front-end</b>, desenhando produtos em que o risco é real: compliance, folha de pagamento, decisões de saúde, dados financeiros.",
      es: "Me gradué en <b>2005</b> con una especialización en marketing y diseño digital y, desde entonces, he trabajado entre <b>UX/UI, estrategia de producto y desarrollo front-end</b>, diseñando productos donde lo que está en juego es real: compliance, nóminas, decisiones de salud, datos financieros."
    },
    "about.ch2.name": { en: "Scale", pt: "Escala", es: "Escala" },
    "about.ch2.text": {
      en: "I've led design for Brazil's largest exam-prep platform, with <b>10M+ registered users</b>, built multi-role enterprise systems from zero, and shipped products for US-based SaaS teams as a remote contractor. I also teach UX/UI and Figma at <b>Jala University</b>, training the next generation of LATAM designers and engineers.",
      pt: "Liderei o design da maior plataforma de preparação para concursos do Brasil, com <b>mais de 10M de usuários cadastrados</b>, construí sistemas corporativos multiperfil do zero e entreguei produtos para times de SaaS nos EUA como contratado remoto. Também ensino UX/UI e Figma na <b>Jala University</b>, formando a próxima geração de designers e engenheiros da América Latina.",
      es: "Lideré el diseño de la mayor plataforma de preparación para oposiciones de Brasil, con <b>más de 10M de usuarios registrados</b>, construí sistemas corporativos multiperfil desde cero y entregué productos para equipos de SaaS en EE. UU. como contratista remoto. También enseño UX/UI y Figma en <b>Jala University</b>, formando a la próxima generación de diseñadores e ingenieros de Latinoamérica."
    },
    "about.quote": {
      en: "I care about <em>the system underneath the screen</em> as much as the screen itself, because the best interface in the world doesn't help if the structure behind it is broken.",
      pt: "Eu me importo com <em>o sistema por baixo da tela</em> tanto quanto com a tela em si, porque a melhor interface do mundo não adianta se a estrutura por trás dela está quebrada.",
      es: "Me importa <em>el sistema que hay debajo de la pantalla</em> tanto como la pantalla en sí, porque la mejor interfaz del mundo no sirve si la estructura que hay detrás está rota."
    },
    "about.contact.label": { en: "Contact", pt: "Contato", es: "Contacto" },
    "about.contact.title": {
      en: "Let's build something <em>that matters</em>",
      pt: 'Vamos construir algo <em>que importa</em>',
      es: 'Construyamos algo <em>que importe</em>'
    },
    "about.contact.p1": {
      en: "Got a product or feature to design? Need a Senior Product Designer to plug into your team?",
      pt: "Tem um produto ou funcionalidade para desenhar? Precisa de um Designer de Produto Sênior para entrar no seu time?",
      es: "¿Tienes un producto o una funcionalidad para diseñar? ¿Necesitas un Diseñador de Producto Senior que se sume a tu equipo?"
    },
    "about.contact.p2": {
      en: "I'm available for remote collaboration as an independent contractor (UX/UI, Product Design).",
      pt: "Estou disponível para colaboração remota como contratado independente (UX/UI, Design de Produto).",
      es: "Estoy disponible para colaboración remota como contratista independiente (UX/UI, Diseño de Producto)."
    },
    "about.contact.fact1": {
      en: '<b>Based in</b> Brasília, Brazil',
      pt: '<b>Baseado em</b> Brasília, Brasil',
      es: '<b>Radicado en</b> Brasilia, Brasil'
    },
    "about.contact.fact2": {
      en: 'Working with <b>US &amp; EU</b> time zones, async and in real time, invoicing in <b>USD</b>.',
      pt: 'Trabalhando nos fusos dos <b>EUA e da Europa</b>, de forma assíncrona e em tempo real, faturando em <b>USD</b>.',
      es: 'Trabajando en las zonas horarias de <b>EE. UU. y Europa</b>, en asíncrono y en tiempo real, facturando en <b>USD</b>.'
    },
    "about.contact.cta": {
      en: "Connect with me on LinkedIn →",
      pt: "Conecte-se comigo no LinkedIn →",
      es: "Conéctate conmigo en LinkedIn →"
    }
  };

  /* Strings específicas de uma página vêm em i18n/<pagina>.js, carregado ANTES
     deste arquivo, que define window.I18N_PAGE_STRINGS. São mescladas aqui —
     cada case study tem o seu, mantendo este arquivo enxuto. */
  var PAGE_STRINGS = window.I18N_PAGE_STRINGS;
  if (PAGE_STRINGS) {
    for (var _k in PAGE_STRINGS) {
      if (Object.prototype.hasOwnProperty.call(PAGE_STRINGS, _k)) {
        STRINGS[_k] = PAGE_STRINGS[_k];
      }
    }
  }

  /* ═════════════════════════ RUNTIME ═════════════════════════ */

  function safeLocalGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeLocalSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function detect() {
    var q = null;
    try { q = new URL(window.location.href).searchParams.get("lang"); } catch (e) {}
    if (q && LANGS.indexOf(q) > -1) { safeLocalSet(STORE_KEY, q); return q; }
    var s = safeLocalGet(STORE_KEY);
    if (s && LANGS.indexOf(s) > -1) return s;
    var n = (navigator.language || navigator.userLanguage || "").slice(0, 2).toLowerCase();
    return LANGS.indexOf(n) > -1 ? n : DEFAULT;
  }

  var current = detect();
  var root = document.documentElement;
  var htmlLang = function (l) { return l === "pt" ? "pt-BR" : l; };
  root.lang = htmlLang(current);

  /* HEAD TIME: esconde o conteúdo traduzível até a troca (só quando não é o
     idioma padrão) — evita o "flash" do inglês para quem lê em PT/ES. */
  if (current !== DEFAULT) {
    var cloak = document.createElement("style");
    cloak.id = "i18n-cloak";
    cloak.textContent = "[data-i18n],[data-i18n-html]{visibility:hidden!important}";
    (document.head || root).appendChild(cloak);
  }

  /* CSS do switcher — pill colapsado (só o idioma atual + seta) agrupado com os
     links da nav; ao abrir, os outros idiomas expandem para a esquerda em fluxo
     (empurram o conteúdo, sem sobrepor). Tokens do site com fallback escuro. */
  var sw = document.createElement("style");
  sw.textContent =
    ".lang-switch-li{list-style:none}" +
    ".lang-switch button{-webkit-appearance:none;appearance:none;background:none;" +
    "border:0;margin:0;cursor:pointer;font-family:inherit}" +
    ".lang-switch{position:relative;display:inline-flex;align-items:center;flex:0 0 auto;" +
    "font-family:var(--sans,'Urbanist',sans-serif)}" +
    ".lang-switch-current{display:inline-flex;align-items:center;gap:6px;font-size:12px;" +
    "font-weight:700;letter-spacing:.12em;text-transform:uppercase;line-height:1;" +
    "color:var(--white,#F4F6F3);padding:6px 2px;flex:0 0 auto}" +
    ".lang-switch-caret{display:block;width:9px;height:6px;opacity:.55;" +
    "transition:transform .25s ease}" +
    ".lang-switch.is-open .lang-switch-caret{transform:rotate(180deg)}" +
    ".lang-switch-menu{display:flex;align-items:center;gap:14px;overflow:hidden;" +
    "max-width:0;opacity:0;padding-right:0;" +
    "transition:max-width .24s ease,opacity .18s ease,padding-right .24s ease}" +
    ".lang-switch.is-open .lang-switch-menu{max-width:160px;opacity:1;padding-right:14px}" +
    ".lang-switch-menu button{font:inherit;font-size:12px;font-weight:700;letter-spacing:.12em;" +
    "text-transform:uppercase;line-height:1;color:var(--dim,#5E676D);padding:6px 2px;" +
    "white-space:nowrap;transition:color .18s ease}" +
    ".lang-switch-menu button:hover{color:var(--white,#F4F6F3)}";
  (document.head || root).appendChild(sw);

  function removeCloak() {
    var c = document.getElementById("i18n-cloak");
    if (c && c.parentNode) c.parentNode.removeChild(c);
  }

  function val(key) {
    var e = STRINGS[key];
    if (!e) return null;
    return e[current] != null ? e[current] : e[DEFAULT];
  }

  var changeCbs = [];
  var switchers = [];

  function applySwaps() {
    root.lang = htmlLang(current);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = val(el.getAttribute("data-i18n"));
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var v = val(el.getAttribute("data-i18n-html"));
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split("|").forEach(function (pair) {
        var i = pair.indexOf(":");
        if (i < 0) return;
        var attr = pair.slice(0, i).trim();
        var v = val(pair.slice(i + 1).trim());
        if (v != null) el.setAttribute(attr, v);
      });
    });

    var page = (document.body && document.body.getAttribute("data-i18n-page")) ||
               root.getAttribute("data-i18n-page");
    if (page) {
      var t = val(page + ".meta.title");
      if (t) document.title = t;
      var m = document.querySelector('meta[name="description"]');
      var mv = val(page + ".meta.description");
      if (m && mv) m.setAttribute("content", mv);
    }

    renderSwitcher();
    changeCbs.forEach(function (cb) { try { cb(current); } catch (e) {} });
  }

  function setLang(l) {
    if (LANGS.indexOf(l) < 0 || l === current) return;
    current = l;
    safeLocalSet(STORE_KEY, l);
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("lang", l);
      window.history.replaceState(null, "", u);
    } catch (e) {}
    applySwaps();
  }

  /* cria uma instância do pill (usada na nav e no rodapé). mountFn recebe o
     wrapper pronto e decide onde inseri-lo. */
  function makeSwitcher(mountFn) {
    var wrap = document.createElement("div");
    wrap.className = "lang-switch";

    var menu = document.createElement("div");
    menu.className = "lang-switch-menu";

    var currentBtn = document.createElement("button");
    currentBtn.type = "button";
    currentBtn.className = "lang-switch-current";
    currentBtn.setAttribute("aria-haspopup", "true");
    currentBtn.setAttribute("aria-expanded", "false");
    currentBtn.setAttribute("aria-label", "Change language / Mudar idioma");
    currentBtn.innerHTML =
      '<span class="lang-switch-code"></span>' +
      '<svg class="lang-switch-caret" viewBox="0 0 10 6" fill="none" aria-hidden="true">' +
      '<path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>';

    wrap.appendChild(menu);
    wrap.appendChild(currentBtn);
    mountFn(wrap);

    function close() {
      wrap.classList.remove("is-open");
      currentBtn.setAttribute("aria-expanded", "false");
      document.removeEventListener("click", onDoc, true);
      document.removeEventListener("keydown", onKey, true);
    }
    function open() {
      wrap.classList.add("is-open");
      currentBtn.setAttribute("aria-expanded", "true");
      document.addEventListener("click", onDoc, true);
      document.addEventListener("keydown", onKey, true);
    }
    function onDoc(e) { if (!wrap.contains(e.target)) close(); }
    function onKey(e) { if (e.key === "Escape") { close(); currentBtn.focus(); } }

    currentBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (wrap.classList.contains("is-open")) close(); else open();
    });

    switchers.push({
      menu: menu,
      code: currentBtn.querySelector(".lang-switch-code"),
      close: close
    });
  }

  function buildSwitcher() {
    /* nav — agrupado com os links */
    var navLinks = document.querySelector(".nav-links");
    var navHost = navLinks || document.querySelector(".nav-inner");
    if (navHost && !navHost.querySelector(".lang-switch")) {
      makeSwitcher(function (wrap) {
        if (navLinks) {
          var li = document.createElement("li");
          li.className = "lang-switch-li";
          li.appendChild(wrap);
          navLinks.appendChild(li);
        } else {
          navHost.appendChild(wrap);
        }
      });
    }

    /* rodapé (e qualquer outro ponto marcado com .lang-switch-slot) */
    document.querySelectorAll(".lang-switch-slot").forEach(function (slot) {
      if (slot.querySelector(".lang-switch")) return;
      makeSwitcher(function (wrap) { slot.appendChild(wrap); });
    });

    renderSwitcher();
  }

  /* mostra o idioma atual no pill; o menu lista só os outros dois */
  function renderSwitcher() {
    if (!switchers.length) return;
    switchers.forEach(function (s) {
      s.code.textContent = current.toUpperCase();
      s.menu.innerHTML = "";
      LANGS.forEach(function (l) {
        if (l === current) return;
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-lang", l);
        b.textContent = l.toUpperCase();
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          s.close();
          setLang(l);
        });
        s.menu.appendChild(b);
      });
    });
  }

  /* API pública — páginas podem ler o idioma atual e reagir à troca. */
  window.I18N = {
    get lang() { return current; },
    t: val,
    set: setLang,
    langs: LANGS.slice(),
    onChange: function (cb) { if (typeof cb === "function") changeCbs.push(cb); return cb; }
  };

  function init() {
    buildSwitcher();
    if (current !== DEFAULT) applySwaps();
    else { renderSwitcher(); changeCbs.forEach(function (cb) { try { cb(current); } catch (e) {} }); }
    removeCloak();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* rede de segurança: se algo travar antes do init, nunca deixe a página invisível. */
  window.addEventListener("load", removeCloak);
  setTimeout(removeCloak, 3000);
})();
