(function () {
  'use strict';

  // --- THEME MANAGEMENT (AUTO + TOGGLE, NO SENSITIVE DATA STORAGE) ---
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById('btn-theme-toggle');

  function setTheme(mode) {
    const validMode = mode === 'dark' ? 'dark' : 'light';
    rootEl.setAttribute('data-theme', validMode);
    if (themeToggleBtn) {
      themeToggleBtn.textContent = validMode === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
    }
  }

  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(prefersDark ? 'dark' : 'light');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      const current = rootEl.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // --- TAB NAVIGATION & POSTER MODE ---
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const sections = {
    diagram: document.getElementById('section-diagram'),
    matrix: document.getElementById('section-matrix'),
    simulator: document.getElementById('section-simulator'),
    criteria: document.getElementById('section-criteria')
  };
  const posterToggleBtn = document.getElementById('btn-poster-toggle');
  const mainTabsNav = document.getElementById('main-tabs');
  let currentTab = 'diagram';
  let posterMode = false;

  function showTab(tabName) {
    if (!Object.prototype.hasOwnProperty.call(sections, tabName)) {
      return;
    }
    currentTab = tabName;
    posterMode = false;
    posterToggleBtn.textContent = 'Vista Póster Completo';
    mainTabsNav.classList.remove('hidden');

    Object.keys(sections).forEach(function (key) {
      sections[key].classList.toggle('hidden', key !== tabName);
    });
    tabButtons.forEach(function (btn) {
      btn.setAttribute('data-active', btn.dataset.tab === tabName ? 'true' : 'false');
    });
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      showTab(btn.dataset.tab);
    });
  });

  posterToggleBtn.addEventListener('click', function () {
    posterMode = !posterMode;
    if (posterMode) {
      posterToggleBtn.textContent = 'Volver a Pestañas';
      mainTabsNav.classList.add('hidden');
      sections.diagram.classList.remove('hidden');
      sections.matrix.classList.remove('hidden');
      sections.simulator.classList.add('hidden');
      sections.criteria.classList.remove('hidden');
      applyRouteFilter('all');
    } else {
      showTab(currentTab);
    }
  });

  document.getElementById('btn-print').addEventListener('click', function () {
    if (!posterMode) {
      posterToggleBtn.click();
    }
    window.setTimeout(function () {
      window.print();
    }, 100);
  });

  // --- ROUTE HIGHLIGHTING ---
  const routeData = {
    'biz-exec': {
      title: 'Ruta Prescrita: Negocio · Ejecutivo (C-Level / Directores)',
      layers: 'Capa Permitida: SOLO GOLD',
      summary: 'Prioridad absoluta en confiabilidad, cero contradicción entre áreas y cero fricción técnica. Los KPIs corporativos se resuelven con Looker Data Agents (LookML), con opción de exponerlos en Gemini Enterprise vía A2A para briefings.',
      rules: [
        { label: 'Agente Primario', text: 'Looker Data Agents sobre Gold (y opcionalmente Looker vía A2A en Gemini Enterprise).' },
        { label: 'Regla Medallion', text: 'SOLO Gold certificada. Bronze y Silver estrictamente prohibidas.' },
        { label: 'Guardrail Crítico', text: 'OAuth pass-through + auditoría de KPIs + BI Engine para respuestas inmediatas.' }
      ]
    },
    'biz-ops': {
      title: 'Ruta Prescrita: Negocio · Operativo (Áreas de Negocio y Power-Users)',
      layers: 'Capa Permitida: GOLD (Silver solo Power-Users)',
      summary: 'Equilibrio entre agilidad operativa y gobernanza. Looker Data Agents para BI del área, BQ embebidos en Gemini Enterprise para trabajo diario sin entrar a GCP y/o cruzando con Docs/CRM, y BQ Studio solo para analistas Power-Users.',
      rules: [
        { label: 'Agente Primario', text: 'Looker Data Agents (BI del área) o BQ embebidos en Gemini Enterprise (vistas Gold).' },
        { label: 'Regla Medallion', text: 'Gold para el 90% de casos. Silver solo vistas filtradas para Power-Users. Bronze prohibida.' },
        { label: 'Guardrail Crítico', text: 'RLS por territorio/cartera, 10–30 Golden Queries y límites de bytes escaneados.' }
      ]
    },
    'tech-exec': {
      title: 'Ruta Prescrita: Tecnología · Ejecutivo (CTO / CDO / Heads of Platform)',
      layers: 'Capa Permitida: SOLO GOLD (Observabilidad & FinOps)',
      summary: 'Consumo estratégico de métricas de plataforma, costos Cloud/FinOps, SLAs y telemetría de agentes (Agent Analytics) combinables con contexto de proyectos, Jira y post-mortems.',
      rules: [
        { label: 'Agente Primario', text: 'Looker Data Agents (FinOps y SLAs auditables) + BQ en Gemini para cruce con Jira/post-mortems.' },
        { label: 'Regla Medallion', text: 'Solo Data Marts Gold de observabilidad, billing y gobierno de datos.' },
        { label: 'Guardrail Crítico', text: 'Trazabilidad de costos por equipo/proyecto y control de acceso por dominio.' }
      ]
    },
    'tech-ops': {
      title: 'Ruta Prescrita: Tecnología · Operativo (Data Eng / Analytics Eng / Data Science / SRE)',
      layers: 'Capa Permitida: SILVER & GOLD (Bronze solo DE Sandbox)',
      summary: 'Máxima potencia técnica con SQL auditable, notebooks Python, generación de pipelines Dataform y diagnóstico a nivel de registro antes de promover productos de datos a Gold y LookML.',
      rules: [
        { label: 'Agente Primario', text: 'BQ Data Agents en BigQuery Studio (Conversational Analytics + DE Agent + DS Agent).' },
        { label: 'Regla Medallion', text: 'Silver como base diaria; Gold para QA; Bronze únicamente en sandbox de ingeniería de datos.' },
        { label: 'Guardrail Crítico', text: 'Policy Tags de PII, cuotas dev/sandbox y Go-Live Gate antes de exponer a Negocio.' }
      ]
    }
  };

  const routeBtns = Array.from(document.querySelectorAll('.route-btn'));
  const routeCards = Array.from(document.querySelectorAll('[data-route-card]'));
  const routeNodes = Array.from(document.querySelectorAll('[data-routes]'));
  const activeRouteBadge = document.getElementById('active-route-badge');
  const detailBox = document.getElementById('route-detail-box');
  const detailTitle = document.getElementById('route-detail-title');
  const detailLayers = document.getElementById('route-detail-layers');
  const detailSummary = document.getElementById('route-detail-summary');
  const detailRules = document.getElementById('route-detail-rules');

  function applyRouteFilter(route) {
    const validRoute = route === 'all' || Object.prototype.hasOwnProperty.call(routeData, route) ? route : 'all';

    routeBtns.forEach(function (btn) {
      btn.setAttribute('data-active', btn.dataset.route === validRoute ? 'true' : 'false');
    });

    routeCards.forEach(function (card) {
      const match = validRoute === 'all' || card.dataset.routeCard === validRoute;
      card.classList.toggle('flow-dimmed', !match);
      card.classList.toggle('flow-active', validRoute !== 'all' && card.dataset.routeCard === validRoute);
    });

    routeNodes.forEach(function (node) {
      const supported = (node.dataset.routes || '').split(' ');
      const match = validRoute === 'all' || supported.includes(validRoute);
      node.classList.toggle('flow-dimmed', !match);
      node.classList.toggle('flow-active', validRoute !== 'all' && match);
    });

    if (validRoute === 'all') {
      activeRouteBadge.textContent = 'Mostrando arquitectura completa';
      detailBox.classList.add('hidden');
      return;
    }

    const info = routeData[validRoute];
    activeRouteBadge.textContent = info.layers;
    detailTitle.textContent = info.title;
    detailLayers.textContent = info.layers;
    detailSummary.textContent = info.summary;
    detailRules.replaceChildren();

    info.rules.forEach(function (rule) {
      const box = document.createElement('div');
      box.className = 'mini-card';

      const lbl = document.createElement('div');
      lbl.className = 'mini-title';
      lbl.textContent = rule.label;

      const txt = document.createElement('p');
      txt.textContent = rule.text;

      box.appendChild(lbl);
      box.appendChild(txt);
      detailRules.appendChild(box);
    });

    detailBox.classList.remove('hidden');
  }

  routeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyRouteFilter(btn.dataset.route);
    });
  });

  routeCards.forEach(function (card) {
    card.addEventListener('click', function () {
      const target = card.dataset.routeCard;
      const alreadyActive = card.classList.contains('flow-active');
      applyRouteFilter(alreadyActive ? 'all' : target);
    });
  });

  // --- PRESCRIPTIVE SIMULATOR ---
  const allowedOptions = {
    func: ['business', 'tech'],
    level: ['exec', 'ops'],
    governance: ['strict', 'domain', 'adhoc'],
    sources: ['structured', 'gemini', 'engineering'],
    granularity: ['gold', 'silver', 'bronze'],
    readiness: ['high', 'low']
  };

  const state = {
    func: 'business',
    level: 'exec',
    governance: 'strict',
    sources: 'structured',
    granularity: 'gold',
    readiness: 'high'
  };

  const simStatusPill = document.getElementById('sim-status-pill');
  const simAlert = document.getElementById('sim-alert');
  const simAgentCard = document.getElementById('sim-agent-card');
  const simAgentName = document.getElementById('sim-agent-name');
  const simAgentWhy = document.getElementById('sim-agent-why');
  const simLayer = document.getElementById('sim-layer');
  const simAlt = document.getElementById('sim-alt');
  const simGuardrails = document.getElementById('sim-guardrails');
  const simAntipattern = document.getElementById('sim-antipattern');

  function evaluateScenario() {
    let status = { text: 'AUTORIZADO', cls: 'pill-ok' };
    let alert = null;
    let agent = { name: '', why: '', tint: 'tint-looker' };
    let layer = 'GOLD (Certificada)';
    let alt = '';
    let guardrails = [];
    let antipattern = '';

    const isBiz = state.func === 'business';
    const isExec = state.level === 'exec';

    if (state.granularity === 'bronze' && (isBiz || isExec)) {
      status = { text: 'BLOQUEADO — REDISEÑAR', cls: 'pill-no' };
      alert = {
        tint: 'tint-error',
        title: 'Violación de Regla Dura: Capa Bronze prohibida para este perfil',
        body: 'Nunca conectes agentes de Negocio o Ejecutivos a datos crudos (Bronze). Primero cura el dominio (Bronze → Silver → Gold) con el Data Engineering Agent en BigQuery.'
      };
      agent = {
        name: 'Paso Previo: Data Engineering Agent (BigQuery Studio)',
        why: 'El equipo de Tecnología debe construir el pipeline curado hacia Gold con limpieza, deduplicación y enmascaramiento PII antes de habilitar consumo conversacional.',
        tint: 'tint-bq'
      };
      layer = 'BRONZE → promover a GOLD';
      alt = 'Luego habilitar Looker Data Agents o BQ en Gemini';
      guardrails = [
        'Curar y certificar el dominio en capa Gold antes de publicar el agente.',
        'Aplicar Policy Tags / Data Masking para PII en Silver y Gold.',
        'Validar 10–30 Golden Queries con el Data Product Owner.'
      ];
      antipattern = 'Publicar un agente sobre tablas crudas de ingesta “para salir rápido”: genera cifras erróneas y pérdida inmediata de confianza ejecutiva.';
    } else if (state.readiness === 'low' && (isBiz || isExec || state.sources === 'gemini')) {
      status = { text: 'PRERREQUISITO PENDIENTE', cls: 'pill-warn' };
      alert = {
        tint: 'tint-warning',
        title: 'Baja Madurez de Metadatos (Data Readiness Gate)',
        body: 'Publicar un agente en Looker o Gemini Enterprise sin descripciones de negocio, glosario ni Golden Queries dispara alucinaciones de Text-to-SQL.'
      };
      agent = {
        name: 'Primero Curar Metadatos → Luego ' + (state.sources === 'gemini' ? 'Agente en Gemini Enterprise' : 'Looker Data Agents'),
        why: 'Usa BigQuery Studio internamente con el equipo de datos para documentar esquemas en Dataplex / LookML y validar consultas antes del despliegue masivo.',
        tint: 'tint-bq'
      };
      layer = 'GOLD (requiere documentación)';
      alt = 'Piloto cerrado en BQ Studio (solo equipo de datos)';
      guardrails = [
        'Completar descripciones de columnas y glosario en Dataplex / Knowledge Catalog.',
        'Crear vistas Gold con nombres legibles de negocio (ocultar campos técnicos).',
        'Superar evaluación de precisión >90% con Golden Queries antes del Go-Live.'
      ];
      antipattern = 'Lanzar un agente en Gemini Enterprise sobre tablas con nombres crípticos esperando que el modelo adivine la lógica de negocio.';
    } else if (state.granularity === 'silver' && isExec) {
      status = { text: 'AJUSTE DE CAPA REQUERIDO', cls: 'pill-warn' };
      alert = {
        tint: 'tint-warning',
        title: 'Perfiles Ejecutivos no deben consultar capa Silver directamente',
        body: 'La granularidad transaccional sin capa semántica genera métricas inconsistentes. Agrega y certifica el KPI en Gold / LookML antes de exponerlo.'
      };
      agent = {
        name: 'Looker Data Agents (sobre LookML · Gold)',
        why: 'Garantiza respuestas ejecutivas deterministas y auditables; si el consumo debe ser en Gemini Enterprise, expón el Looker Data Agent vía A2A.',
        tint: 'tint-looker'
      };
      layer = 'GOLD (Promover desde Silver)';
      alt = state.sources === 'gemini' ? 'Exponer Looker Data Agent en Gemini Enterprise vía A2A' : 'Looker Dashboard + Conversational Analytics';
      guardrails = [
        'Definir el KPI oficialmente en LookML (Single Source of Truth).',
        'Aplicar OAuth pass-through y RLS por unidad de negocio.',
        'Configurar BI Engine / caché para latencia sub-segundo.'
      ];
      antipattern = 'Conectar ejecutivos a tablas transaccionales Silver: cada pregunta puede agrupar distinto fechas fiscales, devoluciones o impuestos.';
    } else if (!isBiz && !isExec && (state.sources === 'engineering' || state.governance === 'adhoc' || state.granularity === 'bronze' || state.granularity === 'silver')) {
      status = { text: 'AUTORIZADO (TÉCNICO)', cls: 'pill-ok' };
      agent = {
        name: state.granularity === 'bronze' ? 'BQ Data Engineering Agent (BigQuery Studio)' : 'BQ Data Agents (BigQuery Studio)',
        why: state.granularity === 'bronze'
          ? 'Adecuado para perfilado de datos crudos, schema discovery y generación asistida de pipelines Dataform (Bronze → Silver → Gold) en sandbox.'
          : 'Permite exploración ad-hoc con SQL auditable, RCA granular, prototipado de métricas y ciencia de datos (Python / BQML).',
        tint: 'tint-bq'
      };
      layer = state.granularity === 'bronze' ? 'BRONZE (Solo Sandbox DE)' : (state.granularity === 'silver' ? 'SILVER (Estándar Técnico)' : 'GOLD / SILVER');
      alt = 'BQ en Gemini (solo si SRE/Ops TI cruza vistas filtradas con runbooks/Jira)';
      guardrails = [
        'Configurar cuota maximum_bytes_billed por proyecto/usuario.',
        'Aplicar Policy Tags de enmascaramiento PII incluso en Silver.',
        'Promover métricas validadas a Gold / LookML antes de exponer a Negocio.'
      ];
      antipattern = 'Compartir directamente un agente de BigQuery Studio apuntando a Silver/Bronze con usuarios finales de negocio.';
    } else if (state.governance === 'strict' || isExec) {
      agent = {
        name: 'Looker Data Agents (Capa Semántica LookML)',
        why: state.sources === 'gemini'
          ? 'Dado que exige cero deriva semántica, el KPI debe vivir en LookML. Para atender el canal de Gemini Enterprise, publica este Looker Data Agent vía A2A en lugar de duplicar fórmulas en BQ.'
          : 'Estándar de oro para KPIs certificados: elimina deriva semántica, hereda seguridad RLS/OAuth de Looker y escala a alta concurrencia.',
        tint: 'tint-looker'
      };
      layer = 'GOLD (Data Marts + LookML)';
      alt = state.sources === 'gemini'
        ? 'Exponer Looker Data Agent en Gemini Enterprise vía A2A (BQ directo en Gemini solo si NO existe Looker)'
        : 'Publicable en Gemini Enterprise vía A2A si luego se requiere cruce con Docs/Drive';
      guardrails = [
        'Exponer únicamente Explores curados y aprobados por el dueño de dominio.',
        'Validar access_filters (RLS) y delegación OAuth del usuario final.',
        'Habilitar caché / PDTs / BI Engine para optimizar latencia y costos.'
      ];
      antipattern = 'Duplicar lógica de LookML en prompts de texto de un BQ Data Agent embebido en Gemini (crea dos verdades contradictorias).';
    } else if (state.sources === 'gemini') {
      agent = {
        name: 'Agentes de BQ embebidos en Gemini Enterprise',
        why: 'Permite consultar dominios Gold de BigQuery desde el chat corporativo diario sin abrir GCP y combinar cifras con Drive, Docs, PDFs, CRM o Jira.',
        tint: 'tint-gemini'
      };
      layer = (!isBiz && state.granularity === 'silver') ? 'SILVER Filtrada / GOLD (Ops TI)' : 'GOLD (Vistas Curadas)';
      alt = 'Migrar a Looker Data Agents (y A2A) si el KPI se vuelve corporativo/regulado';
      guardrails = [
        'Limitar el agente a 5–15 tablas/vistas Gold del dominio con descripciones claras.',
        'Cargar 10–30 Golden Queries y filtros temporales por defecto.',
        'Exigir OAuth/IAM pass-through + RLS/CLS en BigQuery + Agent Analytics.'
      ];
      antipattern = 'Conectar el agente embebido a datasets completos sin curar o usar una Service Account compartida.';
    } else if (isBiz && !isExec && state.granularity === 'silver') {
      status = { text: 'AUTORIZADO CON GUARDRAILS', cls: 'pill-warn' };
      alert = {
        tint: 'tint-warning',
        title: 'Acceso a Silver reservado a Analistas de Negocio Power-Users',
        body: 'Habilitar únicamente si el usuario puede auditar el SQL generado y opera sobre vistas Silver con PII enmascarada.'
      };
      agent = {
        name: 'BQ Data Agents (BigQuery Studio — Power-Users)',
        why: 'Permite investigar anomalías granulares y joins ad-hoc aún no modelados en LookML con transparencia total sobre el SQL ejecutado.',
        tint: 'tint-bq'
      };
      layer = 'SILVER (Vistas Gobernadas) + GOLD';
      alt = 'Promover a Gold + Looker Data Agents cuando el análisis sea recurrente';
      guardrails = [
        'Exponer solo vistas Silver curadas con Policy Tags PII y particionamiento.',
        'Aplicar límites estrictos de maximum_bytes_billed.',
        'Revisar trimestralmente qué consultas ad-hoc deben promoverse a Gold/LookML.'
      ];
      antipattern = 'Abrir acceso directo a Silver en BigQuery Studio a toda el área comercial/operativa sin capacitación ni límites FinOps.';
    } else {
      agent = {
        name: 'Looker Data Agents (preferido) o BQ Data Agents (Gold)',
        why: 'Sobre capa Gold estructurada, Looker Data Agents maximiza consistencia semántica; si no existe Looker, un BQ Data Agent curado ofrece despliegue ágil (en Studio para analistas o publicado en Gemini para negocio).',
        tint: 'tint-looker'
      };
      layer = 'GOLD (Data Mart de Dominio)';
      alt = 'BQ embebido en Gemini si el usuario no debe entrar a BI ni GCP';
      guardrails = [
        'Mantener 1 Data Agent por dominio (5–15 tablas Gold o 1–3 Explores).',
        'Documentar glosario, sinónimos y 10–30 Golden Queries verificadas.',
        'Monitorear costos, latencia y preguntas fallidas en BigQuery Agent Analytics.'
      ];
      antipattern = 'Crear múltiples agentes superpuestos con definiciones distintas para el mismo dominio de negocio.';
    }

    simStatusPill.textContent = status.text;
    simStatusPill.className = 'pill ' + status.cls;

    if (alert) {
      simAlert.className = 'sim-alert ' + alert.tint;
      simAlert.replaceChildren();

      const titleEl = document.createElement('strong');
      titleEl.textContent = alert.title;
      const bodyEl = document.createElement('p');
      bodyEl.textContent = alert.body;

      simAlert.appendChild(titleEl);
      simAlert.appendChild(bodyEl);
    } else {
      simAlert.className = 'sim-alert hidden';
      simAlert.replaceChildren();
    }

    simAgentCard.className = 'sim-result-box ' + agent.tint;
    simAgentName.textContent = agent.name;
    simAgentWhy.textContent = agent.why;
    simLayer.textContent = layer;
    simAlt.textContent = alt;

    simGuardrails.replaceChildren();
    guardrails.forEach(function (item) {
      const li = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'guardrail-dot';
      dot.textContent = '•';
      const txt = document.createElement('span');
      txt.textContent = item;
      li.appendChild(dot);
      li.appendChild(txt);
      simGuardrails.appendChild(li);
    });

    simAntipattern.textContent = antipattern;
  }

  document.querySelectorAll('[data-group]').forEach(function (groupEl) {
    const groupName = groupEl.dataset.group;
    if (!Object.prototype.hasOwnProperty.call(allowedOptions, groupName)) {
      return;
    }
    const buttons = Array.from(groupEl.querySelectorAll('.option-btn'));
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = btn.dataset.value;
        if (!allowedOptions[groupName].includes(val)) {
          return;
        }
        state[groupName] = val;
        buttons.forEach(function (b) {
          b.setAttribute('data-selected', b === btn ? 'true' : 'false');
        });
        evaluateScenario();
      });
    });
  });

  evaluateScenario();
})();
