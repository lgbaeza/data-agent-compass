# Data Agent Compass

**A Prescriptive Operating Framework for Enterprise Data Agents & Lakehouse Governance**

[![Framework](https://img.shields.io/badge/Framework-Data%20Agent%20Compass-1d4ed8?style=flat-square)](#1-árbol-de-decisión-prescriptivo)
[![Stack](https://img.shields.io/badge/Google%20Cloud-BigQuery%20%C2%B7%20Looker%20%C2%B7%20Gemini%20Enterprise-0f766e?style=flat-square)](#4-comparativa-técnica-de-los-3-modelos-de-agentes)
[![Governance](https://img.shields.io/badge/Lakehouse-Bronze%20%C2%B7%20Silver%20%C2%B7%20Gold-b45309?style=flat-square)](#2-mapa-de-capas-medallion-bronze--silver--gold--agentes--perfiles)

> [!IMPORTANT]
> **Principio Rector:** En Google Cloud, **BigQuery Data Agents**, **Looker Data Agents** y los **Agentes de BQ publicados en Gemini Enterprise** comparten la misma base (**Conversational Analytics API**). La decisión no es de herramientas aisladas, sino de **capa semántica**, **superficie de consumo** y **capa Medallion autorizada (`Bronze / Silver / Gold`)** según el riesgo y el perfil del usuario.

---

## Estructura del Repositorio

```text
Data Agent Compass/
├── README.md                  # Documentación prescriptiva nativa para GitHub (Mermaid + tablas + checklists)
├── index.html                 # Herramienta web interactiva standalone (diagrama, matriz y simulador)
├── .nojekyll                  # Habilita publicación directa en GitHub Pages
├── assets/
│   ├── styles.css             # Sistema visual autocontenido (modo claro/oscuro e impresión PDF, sin CDNs)
│   └── app.js                 # Lógica interactiva del trazador de rutas y simulador prescriptivo
└── docs/
    └── decision-rules.json    # Catálogo estructurado (JSON) de reglas de decisión y controles Go-Live
```

### Cómo usar la versión interactiva

- **Uso local inmediato (sin servidor ni dependencias):** abre [`index.html`](./index.html) directamente en cualquier navegador moderno.
- **Servidor local opcional (solo `localhost`):**
  ```bash
  python3 -m http.server 8080 --bind 127.0.0.1
  ```
  Luego abre `http://127.0.0.1:8080`.
- **Publicación en GitHub Pages:** sube esta carpeta a un repositorio en GitHub y activa **Settings → Pages → Deploy from a branch (`main` / root)**. El archivo `.nojekyll` garantiza despliegue inmediato.

---

## 1. Árbol de Decisión Prescriptivo

Cada puerta evalúa una condición binaria (**SÍ / NO**) mutuamente excluyente:

```mermaid
flowchart TD
    START(["Inicio: Nuevo caso de uso de Data Agent"]) --> G1{"1. ¿Es Tecnología Operativa en trabajo técnico? (SQL, ELT, ML, perfilado o RCA)"}

    G1 -->|"SÍ"| G1A{"1a. ¿Requiere datos crudos de ingesta o crear pipelines Dataform?"}
    G1A -->|"SÍ"| RES_BQ_BRONZE["BQ Data Agents en BigQuery Studio (DE Agent) — Capa BRONZE (solo sandbox técnico)"]
    G1A -->|"NO"| RES_BQ_SILVER["BQ Data Agents en BigQuery Studio (Conversational / DS Agent) — Capa SILVER o GOLD"]

    G1 -->|"NO (Negocio o Tecnología Ejecutiva)"| G2{"2. ¿Los datos están curados en Capa GOLD? (limpios, PII enmascarada, catálogo y glosario)"}

    G2 -->|"NO"| RES_BLOCK["BLOQUEADO para Negocio y Ejecutivos — Curar primero Bronze/Silver hacia GOLD en BigQuery"]
    RES_BLOCK -.->|"Única excepción controlada"| EXC_PU["Solo Power-Users de Negocio Operativo — BQ Data Agent (Studio) sobre vista SILVER gobernada"]

    G2 -->|"SÍ (Capa GOLD obligatoria)"| G3{"3. ¿Exige KPIs corporativos certificados / cero deriva semántica o ya existe LookML?"}

    G3 -->|"SÍ"| RES_LOOKER["Looker Data Agents (Capa Semántica LookML) — Capa GOLD"]
    RES_LOOKER -.->|"Opcional: si el canal requerido es el chat diario"| OPT_A2A["Exponer Looker Data Agent en Gemini Enterprise vía A2A (sin duplicar lógica)"]

    G3 -->|"NO (Dominio acotado en Gold sin LookML)"| G4{"4. ¿El usuario consume desde Gemini Enterprise? (sin entrar a GCP y/o cruzando con Drive, Docs, CRM, Jira)"}

    G4 -->|"SÍ"| RES_GEMINI["Agentes de BQ embebidos en Gemini (Gemini Enterprise / Agent Gallery) — Capa GOLD"]
    G4 -->|"NO (Analista con acceso a GCP que requiere SQL auditable)"| RES_BQ_GOLD["BQ Data Agents en BigQuery Studio — Capa GOLD"]

    classDef start fill:#1e293b,stroke:#64748b,color:#ffffff,stroke-width:2px
    classDef gate fill:#334155,stroke:#94a3b8,color:#ffffff,stroke-width:1.5px
    classDef bq fill:#1d4ed8,stroke:#93c5fd,color:#ffffff,stroke-width:2px
    classDef looker fill:#6d28d9,stroke:#c4b5fd,color:#ffffff,stroke-width:2px
    classDef gemini fill:#0f766e,stroke:#5eead4,color:#ffffff,stroke-width:2px
    classDef block fill:#b91c1c,stroke:#fca5a5,color:#ffffff,stroke-width:2px
    classDef warn fill:#b45309,stroke:#fcd34d,color:#ffffff,stroke-width:2px

    class START start
    class G1,G1A,G2,G3,G4 gate
    class RES_BQ_BRONZE,RES_BQ_SILVER,RES_BQ_GOLD bq
    class RES_LOOKER looker
    class RES_GEMINI gemini
    class RES_BLOCK block
    class EXC_PU,OPT_A2A warn
```

---

## 2. Mapa de Capas Medallion (`Bronze / Silver / Gold`) × Agentes × Perfiles

```mermaid
flowchart LR
    subgraph LAKE["Data Lakehouse en BigQuery (Arquitectura Medallion)"]
        B["BRONZE — Raw / Ingesta (datos crudos, sin limpiar, posible PII)"]
        S["SILVER — Curada / Conformada (transaccional limpia, PII enmascarada)"]
        G["GOLD — Productos de Datos (Data Marts certificados, particionados, LookML)"]
        B -->|"ETL / Dataform"| S
        S -->|"Agregación y Semántica"| G
    end

    subgraph AGENTS["Agentes Autorizados"]
        A_BQ["BQ Data Agents (BigQuery Studio)"]
        A_GEM["Agentes de BQ embebidos en Gemini Enterprise"]
        A_LKR["Looker Data Agents (Capa Semántica LookML)"]
    end

    subgraph USERS["Función × Nivel"]
        U_TO["Tecnología · Operativo"]
        U_TE["Tecnología · Ejecutivo"]
        U_BO["Negocio · Operativo"]
        U_BE["Negocio · Ejecutivo"]
    end

    B -.->|"Solo sandbox DE"| A_BQ
    S -->|"Estándar técnico"| A_BQ
    S -.->|"Solo vistas Ops TI"| A_GEM
    G --> A_BQ
    G --> A_GEM
    G --> A_LKR

    A_BQ --> U_TO
    A_BQ -.->|"Solo Power-Users"| U_BO
    A_GEM --> U_BO
    A_GEM --> U_TE
    A_GEM -.->|"Solo vistas Gold cerradas"| U_BE
    A_LKR --> U_BE
    A_LKR --> U_BO
    A_LKR --> U_TE

    classDef bronze fill:#9a3412,stroke:#fdba74,color:#ffffff,stroke-width:2px
    classDef silver fill:#475569,stroke:#cbd5e1,color:#ffffff,stroke-width:2px
    classDef gold fill:#b45309,stroke:#fde68a,color:#ffffff,stroke-width:2px
    classDef bq fill:#1d4ed8,stroke:#93c5fd,color:#ffffff
    classDef gem fill:#0f766e,stroke:#5eead4,color:#ffffff
    classDef lkr fill:#6d28d9,stroke:#c4b5fd,color:#ffffff
    classDef usr fill:#1e293b,stroke:#94a3b8,color:#ffffff

    class B bronze
    class S silver
    class G gold
    class A_BQ bq
    class A_GEM gem
    class A_LKR lkr
    class U_TO,U_TE,U_BO,U_BE usr
```

---

## 3. Matriz Prescriptiva: Función × Nivel × Capas del Data Lake

| Función × Nivel | Roles Típicos | Capa Bronze | Capa Silver | Capa Gold | Agente Primario Prescrito | Alternativa / Extensión Válida |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Negocio · Ejecutivo** | C-Level, VPs, Directores, Comités | 🔴 **PROHIBIDO** | 🔴 **PROHIBIDO** | 🟢 **OBLIGATORIO** | **Looker Data Agents** (KPIs certificados, P&L, OKRs, regulación) | **Looker vía A2A en Gemini Enterprise** para briefings con Docs/Drive; o **BQ embebido en Gemini** *solo si no existe Looker* sobre vistas Gold cerradas. |
| **Negocio · Operativo** | Comercial, Ops, Marketing, Finanzas, CX | 🔴 **PROHIBIDO** | 🟡 **SOLO POWER-USERS** *(vistas filtradas con PII enmascarada)* | 🟢 **ESTÁNDAR (90%)** | **Looker Data Agents** (BI gobernado del área) o **BQ embebido en Gemini** (trabajo diario en Workspace, sin entrar a GCP y/o cruzando con CRM/Docs/tickets) | **BQ Data Agents (BigQuery Studio)** exclusivamente para analistas técnicos (*Power-Users*) con cuota de bytes y revisión de SQL. |
| **Tecnología · Ejecutivo** | CTO, CDO, VP Engineering, Head of Data | 🔴 **PROHIBIDO** | 🔴 **NO RECOMENDADO** | 🟢 **OBLIGATORIO** *(Data Marts de FinOps, SLAs, DORA, Agent Analytics)* | **Looker Data Agents** (costos Cloud/BQ, SLAs y gobierno auditables) | **BQ embebido en Gemini Enterprise** para cruzar telemetría Gold con post-mortems, Jira, Confluence y roadmaps. |
| **Tecnología · Operativo** | Data/Analytics Eng, Data Scientists, SRE, BI Devs | 🟡 **CON GUARDRAILS** *(solo sandbox DE para perfilado y pipelines)* | 🟢 **ESTÁNDAR PRINCIPAL** *(exploración, RCA, features, ML)* | 🟢 **HABILITADO** *(QA, validación y evaluación de agentes)* | **BQ Data Agents (BigQuery Studio)** *(Conversational Analytics + Data Engineering Agent + Data Science Agent)* | **BQ embebido en Gemini** sobre vistas Silver/Gold de observabilidad para SRE/Soporte L2; **Looker** en dev/staging para modelar Explores. |

---

## 4. Comparativa Técnica de los 3 Modelos de Agentes

| Dimensión | BQ Data Agents (BigQuery Studio) | Looker Data Agents | Agentes de BQ embebidos en Gemini |
| :--- | :--- | :--- | :--- |
| **Fundamento semántico** | Tablas/vistas de BigQuery + Dataplex + Instrucciones + *Golden Queries* | **LookML** (Explores, medidas, joins y definiciones deterministas) | Vistas/tablas Gold de BigQuery + Glosario + *Golden Queries* (publicados vía Agent Registry o Federated Query) |
| **Superficie de consumo** | BigQuery Studio / Notebooks / API | Looker UI / Portales BI embebidos *(y opcionalmente Gemini vía A2A)* | **Gemini Enterprise** (Agent Gallery / chat corporativo diario) |
| **Riesgo de deriva semántica** | 🟡 Medio *(depende del contexto y validación humana del SQL)* | 🟢 Muy Bajo *(lógica compilada en LookML)* | 🟡 Bajo–Medio *(exige vistas Gold cerradas y dominio acotado)* |
| **Acceso a SQL / Python / ML** | ✅ Completo *(SQL editable, notebooks, Dataform, BQML)* | ❌ Abstraído *(orientado a autoservicio BI)* | ❌ Abstraído *(orientado a lenguaje natural y productividad)* |
| **Cruce con fuentes no estructuradas** | ❌ No nativo *(salvo Object Tables / BigQuery AI)* | ❌ No nativo | ✅ **Nativo** *(Drive, Docs, Gmail, PDFs, CRM, Jira, ServiceNow + acciones)* |
| **Capas Medallion autorizadas** | **Silver, Gold** *(Bronze solo DE en sandbox)* | **Solo Gold** *(excepción: Explore Silver curado)* | **Gold** *(Silver filtrada únicamente para Ops TI / SRE)* |
| **Seguridad y control de acceso** | IAM de BigQuery + RLS/CLS + Policy Tags | OAuth del usuario + permisos de modelo + `access_filters` | **OAuth / IAM pass-through** + RLS/CLS en BigQuery *(sin copiar registros)* |
| **Cuándo NO usarlo** | Ejecutivos, usuarios masivos sin SQL o reportes financieros regulados | Exploración de esquemas crudos, ciencia de datos o ingeniería ELT | Cuando ya existe LookML para ese KPI *(no dupliques reglas en prompts)* o cuando faltan metadatos |

---

## 5. Criterios Adicionales de Decisión (Más allá de Función, Nivel y Capa)

| # | Criterio | Pregunta Clave | Regla Prescriptiva |
| :---: | :--- | :--- | :--- |
| **1** | **Tolerancia a deriva semántica** | ¿Es inaceptable que dos áreas obtengan cifras distintas para el mismo KPI? | Si es **SÍ** (Finanzas, Regulación, Comisiones, OKRs) → **Looker Data Agents (LookML)** obligatorio. |
| **2** | **Fuentes estructuradas vs. híbridas** | ¿La respuesta requiere cruzar datos de BQ con contratos, correos, tickets o manuales? | Si es **SÍ** → **Gemini Enterprise** (con BQ Data Agent sobre Gold, o delegando vía A2A a Looker si el KPI vive en LookML). |
| **3** | **Complejidad analítica** | ¿Requiere joins ad-hoc complejos, auditoría línea por línea del SQL, Python, BQML o pipelines ELT? | Si es **SÍ** → **BQ Data Agents en BigQuery Studio** (+ Data Engineering / Data Science Agents). |
| **4** | **Canal y fricción de adopción** | ¿El usuario trabaja en consola GCP, dashboards BI o chat corporativo diario? | Lleva el agente al canal natural del usuario para maximizar adopción sin otorgar permisos innecesarios en GCP. |
| **5** | **Seguridad, PII y Compliance** | ¿Aplica RLS por territorio/cartera, enmascaramiento PII o auditoría SOX/PCI/GDPR/LGPD? | Exige **OAuth/IAM pass-through** (identidad del usuario final) + Policy Tags. LookML simplifica RLS complejas multi-tabla. |
| **6** | **Madurez de metadatos (*Data Readiness*)** | ¿Existen nombres legibles, descripciones en Dataplex/Knowledge Catalog y *Golden Queries*? | Si es **NO** → **bloquea publicación a negocio/Gemini**. Cura primero la capa Gold y sus metadatos. |
| **7** | **FinOps y volumen de datos** | ¿Tablas masivas sin particionar o alta concurrencia con preguntas abiertas? | Expón solo tablas **Gold particionadas/clusterizadas**, configura `maximum_bytes_billed`, reservas/Editions y BI Engine. |
| **8** | **Latencia y frescura** | ¿Alta concurrencia BI con caché o eventos operativos *near-real-time*? | Alta concurrencia BI → **Looker** (caché/PDTs); streaming operativo → **BQ Data Agent** con filtro de ventana temporal obligatorio. |

---

## 6. Guías Prescriptivas por Perfil

<details>
<summary><strong>Negocio · Ejecutivo (C-Level, VPs, Directores) — SOLO GOLD</strong></summary>

- **Objetivo:** Respuestas confiables, auditables y consistentes entre áreas sin fricción técnica.
- **Agente primario:** **Looker Data Agents** sobre modelos LookML certificados.
- **Cuando el consumo es en Gemini Enterprise:** Exponer el Looker Data Agent vía A2A para briefings que cruzan KPIs con presentaciones/documentos. Solo usar un BQ Data Agent directo en Gemini si la organización no tiene Looker, y estrictamente sobre vistas Gold cerradas con *Golden Queries*.
- **Prohibido:** Acceso directo a BigQuery Studio, Silver o Bronze.

</details>

<details>
<summary><strong>Negocio · Operativo (Comercial, Ops, Marketing, Finanzas, CX) — GOLD (Silver solo Power-Users)</strong></summary>

- **Objetivo:** Agilidad diaria sin sacrificar consistencia ni seguridad por cartera/región.
- **Agente primario:**
  - **Looker Data Agents** para seguimiento recurrente de KPIs y autoservicio BI del área.
  - **Agentes de BQ embebidos en Gemini Enterprise** cuando el equipo trabaja en el chat corporativo sin entrar a GCP o necesita combinar datos Gold con correos, CRM, contratos o tickets.
- **Excepción controlada (Power-Users):** Analistas técnicos de negocio pueden usar **BQ Data Agents en BigQuery Studio** sobre vistas Silver gobernadas (PII enmascarada + cuota de bytes) para diagnosticar anomalías no modeladas aún en LookML.
- **Prohibido:** Capa Bronze y acceso sin RLS por territorio/cartera.

</details>

<details>
<summary><strong>Tecnología · Ejecutivo (CTO, CDO, VP Engineering, Heads of Platform) — SOLO GOLD</strong></summary>

- **Objetivo:** Visibilidad estratégica de costos Cloud/FinOps, SLAs/SLOs, calidad de datos y telemetría de agentes (*Agent Analytics*).
- **Agente primario:** **Looker Data Agents** sobre Data Marts Gold construidos desde `INFORMATION_SCHEMA`, Billing Export y Cloud Trace.
- **Complemento:** **BQ embebido en Gemini Enterprise** para correlacionar métricas Gold de plataforma con post-mortems, tickets Jira y documentación técnica.
- **Prohibido:** Consultar logs crudos de Bronze para métricas ejecutivas.

</details>

<details>
<summary><strong>Tecnología · Operativo (Data/Analytics Eng, Data Scientists, SRE, BI Devs) — SILVER y GOLD (Bronze solo sandbox DE)</strong></summary>

- **Objetivo:** Velocidad en ingeniería de datos, descubrimiento, RCA granular, ciencia de datos y creación/evaluación de nuevos Data Agents.
- **Agente primario:** **BQ Data Agents en BigQuery Studio** (Conversational Analytics + **Data Engineering Agent** para Dataform + **Data Science Agent** para notebooks/Python/BQML).
- **Complemento:** **BQ embebido en Gemini Enterprise** acotado a vistas Silver/Gold de observabilidad para equipos SRE/Soporte L2 que cruzan alertas con runbooks.
- **Regla de promoción:** Ningún prototipo sobre Silver se comparte con Negocio sin promoverlo antes a **Gold** (y/o LookML) y superar el Go-Live Gate.

</details>

---

## 7. Anti-Patrones Prohibidos (Reglas No Negociables)

> [!CAUTION]
> **5 Anti-Patrones que deben bloquearse en revisión de arquitectura:**
> 1. **“Un solo agente para todo el Data Lake”:** Conectar decenas o cientos de tablas degrada la precisión del SQL y dispara costos. **Regla:** 1 Data Agent por dominio acotado (**5–15 tablas Gold** o **1–3 Explores LookML**).
> 2. **Exponer Bronze (o Silver sin curar) a Negocio o Ejecutivos:** Garantiza cifras contradictorias en directorios y riesgo de fuga de PII. **Regla:** Negocio y Ejecutivos solo consumen **Gold**.
> 3. **Cuenta de Servicio compartida (*God-Mode SA*):** Rompe el aislamiento RLS/CLS y la trazabilidad por usuario. **Regla:** Siempre delegación de identidad del usuario final (**OAuth / IAM pass-through**).
> 4. **Duplicar lógica de LookML en prompts de un BQ Data Agent:** Genera doble mantenimiento y deriva inmediata entre BI y chat. **Regla:** Si el KPI ya vive en LookML, consume el **Looker Data Agent** (directamente o vía A2A en Gemini).
> 5. **Publicar en producción sin evaluación ni telemetría:** Impide detectar regresiones o sobrecostos. **Regla:** Validar precisión con set de *Golden Queries* y habilitar telemetría en **BigQuery Agent Analytics**.

---

## 8. Checklist de Pase a Producción (Go-Live Gate)

> [!TIP]
> Ningún Data Agent debe publicarse a usuarios de negocio o en la Agent Gallery de Gemini Enterprise sin completar estos 7 controles:

- [ ] **Capa certificada:** 100% de las fuentes pertenecen a capa **Gold** (particionadas y clusterizadas) o Explores LookML aprobados.
- [ ] **Metadatos completos:** Descripciones de negocio, glosario en Dataplex/Knowledge Catalog y columnas técnicas/ambiguas excluidas.
- [ ] **Golden Queries validadas:** Mínimo 10–30 preguntas reales del dominio aprobadas por negocio con resultado esperado (>90% de precisión).
- [ ] **Seguridad verificada:** Pruebas con al menos 2 usuarios de distinto perfil confirmando OAuth/IAM pass-through, RLS, CLS y enmascaramiento PII.
- [ ] **Guardrails FinOps activos:** `maximum_bytes_billed` configurado, filtro temporal por defecto en instrucciones y alertas de presupuesto/reservas.
- [ ] **Gobierno y propiedad:** Agente versionado en **Agent Registry** con dueño de dominio (*Data Product Owner*) asignado.
- [ ] **Observabilidad en marcha:** Trazas, latencia, tasa de error y costo por consulta exportados a tablas de **BigQuery Agent Analytics**.
