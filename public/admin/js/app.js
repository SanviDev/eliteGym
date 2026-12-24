const adminData = window.ELITE_ADMIN_DATA;

const appState = {
    section: "dashboard",
    clients: [...adminData.clients],
    staff: [...adminData.staff],
    routines: [...adminData.routines],
    selectedRoutineId: adminData.routines[0]?.id || null,
    exerciseCatalog: [],
    exerciseTranslations: {},
    muscleOptions: [...adminData.muscleOptions],
    selectedClientId: null
};

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function normalizeExerciseText(value) {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9áéíóúñü\s/-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

function getSpanishExerciseName(exercise) {
    const translations = appState.exerciseTranslations.exercises || [];
    const translation = translations.find(item => item.id === exercise.id || item.name === exercise.name);
    if (translation?.nameEs) return translation.nameEs;
    return translateExerciseNameLiterally(exercise.name);
}

function getExerciseAliases(exercise) {
    const translations = appState.exerciseTranslations.exercises || [];
    const translation = translations.find(item => item.id === exercise.id || item.name === exercise.name);
    return translation?.aliases || [];
}

function translateExerciseNameLiterally(name) {
    let translated = name;
    for (const [english, spanish] of adminData.exerciseTranslationPhrases) {
        translated = translated.replace(new RegExp(`\\b${english.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), spanish);
    }
    return translated;
}

async function loadExerciseCatalog() {
    try {
        const [catalogResponse, customResponse, translationsResponse] = await Promise.all([
            fetch("/admin/data/exercises.json"),
            fetch("/admin/data/custom-exercises.json"),
            fetch("/admin/data/exercise-translations.json")
        ]);
        if (!catalogResponse.ok) throw new Error("No se pudo cargar el catálogo");
        const catalog = await catalogResponse.json();
        const custom = customResponse.ok ? await customResponse.json() : [];
        const translations = translationsResponse.ok ? await translationsResponse.json() : {};
        appState.exerciseTranslations = translations;
        appState.exerciseCatalog = [
            ...catalog.map(exercise => ({
                ...exercise,
                nameEs: getSpanishExerciseName(exercise),
                searchAliases: getExerciseAliases(exercise),
                images: (exercise.images || []).map(image => `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${image}`)
            })),
            ...custom.map(exercise => ({
                ...exercise,
                nameEs: exercise.name,
                searchAliases: []
            }))
        ];
    } catch (error) {
        console.error(error);
        toast("Catálogo no disponible", "No se pudo cargar la lista de ejercicios.");
    }
}

const icons = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    badge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/><path d="m8.5 14-1.5 7 5-2 5 2-1.5-7"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
    layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m7 16 4-4 3 2 5-7"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06A1.7 1.7 0 0 0 16.44 18a1.7 1.7 0 0 0-1 .64 1.7 1.7 0 0 0-.38 1.08V20h-2v-.28A1.7 1.7 0 0 0 12 18.05a1.7 1.7 0 0 0-1 .64 1.7 1.7 0 0 0-.38 1.08V20H8.6v-.28A1.7 1.7 0 0 0 7.02 18a1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 4 14.94a1.7 1.7 0 0 0-.64-1H3v-2h.28A1.7 1.7 0 0 0 5 10.9a1.7 1.7 0 0 0-.64-1l-.06-.06 1.42-1.42.06.06A1.7 1.7 0 0 0 7.66 8a1.7 1.7 0 0 0 1-.64A1.7 1.7 0 0 0 9 6.28V6h2v.28A1.7 1.7 0 0 0 12.06 8a1.7 1.7 0 0 0 1-.64A1.7 1.7 0 0 0 13.44 6V6h2v.28A1.7 1.7 0 0 0 17 8a1.7 1.7 0 0 0 1.88-.34l.06-.06 1.42 1.42-.06.06A1.7 1.7 0 0 0 20 10.96a1.7 1.7 0 0 0 .64 1H21v2h-.28A1.7 1.7 0 0 0 19.4 15Z"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    "credit-card": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    "user-plus": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8" cy="7" r="4"/><path d="M19 8v6M16 11h6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
};

function icon(name) { return icons[name] || ""; }
function hydrateIcons(root = document) {
    root.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });
}

const sectionMeta = adminData.sectionMeta;

function navigate(section) {
    appState.section = section;
    document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("is-active", button.dataset.section === section));
    const [label, title] = sectionMeta[section];
    document.getElementById("section-label").textContent = label;
    document.getElementById("section-title").textContent = title;
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("sidebar-overlay").classList.remove("is-visible");
    const renderers = { dashboard: renderDashboard, clients: renderClients, staff: renderStaff, routines: renderRoutines, landing: renderLanding, statistics: renderStatistics, settings: renderSettings };
    renderers[section]();
    document.getElementById("content").focus({ preventScroll: true });
}

function pageHeading(title, description, actionHtml = "") {
    return `<div class="page-heading"><div><h1>${title}</h1><p>${description}</p></div>${actionHtml ? `<div class="heading-actions">${actionHtml}</div>` : ""}</div>`;
}

function renderDashboard() {
    const dashboard = adminData.dashboard;
    const metrics = dashboard.metrics;
    document.getElementById("content").innerHTML =
        pageHeading("Resumen general", `Datos actualizados al ${dashboard.updatedDate}`) +
        `<div class="metrics-grid">${metrics.map(([label, value, change, iconName, tone]) =>
            `<article class="metric-card"><div class="metric-top"><span class="metric-label">${label}</span><span class="metric-icon">${icon(iconName)}</span></div><strong>${value}</strong><span class="metric-change ${tone}">${change}</span></article>`
        ).join("")}</div>
        <div class="dashboard-grid">
            <section class="card"><header class="card-header"><h2>Evolución de ingresos</h2><small>Últimos 6 meses</small></header><div class="card-body">
                <div class="chart-bars">${dashboard.incomeChart.heights.map((height, i) => `<div class="bar-column"><div class="bar" style="height:${height}%"></div><span>${dashboard.incomeChart.months[i]}</span></div>`).join("")}</div>
                <div class="chart-legend"><span class="legend-item"><i></i> Ingresos registrados</span><span class="legend-item"><i class="gray"></i> Meta mensual</span></div>
            </div></section>
            <section class="card"><header class="card-header"><h2>Actividad reciente</h2><small>Hoy</small></header><div class="card-body activity-list">${adminData.activities.map(item =>
                `<article class="activity-item"><span class="activity-marker">${icon(item.icon)}</span><div class="activity-copy"><strong>${item.title}</strong><span>${item.detail}</span></div></article>`
            ).join("")}</div></section>
        </div>`;
    hydrateIcons(document.getElementById("content"));
}

function statusClass(status) {
    if (status === adminData.statusOptions[0]) return "status-success";
    if (status === adminData.statusOptions[1]) return "status-danger";
    if (status === adminData.statusOptions[2]) return "status-warning";
    return "status-neutral";
}

function renderClients() {
    document.getElementById("content").innerHTML =
        pageHeading("Clientes", "Consulta de socios del gimnasio", `<button class="button button-primary" type="button" data-action="new-client">${icon("plus")}<span>Nuevo cliente</span></button>`) +
        `<div class="toolbar"><div class="search-field">${icon("search")}<input id="client-search" type="search" placeholder="Buscar por nombre o identificación"></div>
            <select id="status-filter" aria-label="Filtrar por estado"><option value="">Todos los estados</option>${adminData.statusOptions.map(status => `<option>${status}</option>`).join("")}</select>
            <select id="plan-filter" aria-label="Filtrar por plan"><option value="">Todos los planes</option>${adminData.planOptions.map(plan => `<option>${plan}</option>`).join("")}</select>
        </div>
        <section class="card table-card"><div class="table-wrap"><table><thead><tr><th>Cliente</th><th>Plan</th><th>Estado</th><th>Vencimiento</th><th>Último pago</th><th></th></tr></thead><tbody id="client-tbody"></tbody></table></div></section>`;
    hydrateIcons(document.getElementById("content"));
    filterClients();
    document.getElementById("client-search").addEventListener("input", filterClients);
    document.getElementById("status-filter").addEventListener("change", filterClients);
    document.getElementById("plan-filter").addEventListener("change", filterClients);
}

function filterClients() {
    const search = (document.getElementById("client-search")?.value || "").toLowerCase();
    const status = document.getElementById("status-filter")?.value || "";
    const plan = document.getElementById("plan-filter")?.value || "";
    const filtered = appState.clients.filter(client =>
        (!search || `${client.name} ${client.email}`.toLowerCase().includes(search)) &&
        (!status || client.status === status) &&
        (!plan || client.plan === plan)
    );
    document.getElementById("client-tbody").innerHTML = filtered.map(client => `
        <tr><td><div class="table-name"><span class="avatar">${client.initials}</span><div><strong>${client.name}</strong><small>${client.email}</small></div></div></td>
        <td>${client.plan}</td><td><span class="status ${statusClass(client.status)}">${client.status}</span></td><td>${client.due}</td><td>${client.lastPayment}</td>
        <td><div class="row-actions"><button class="icon-button" type="button" title="Ver perfil" data-client-view="${client.id}">${icon("eye")}</button><button class="icon-button" type="button" title="Editar" data-client-edit="${client.id}">${icon("edit")}</button><button class="icon-button" type="button" title="Marcar pagado" data-client-pay="${client.id}">${icon("credit-card")}</button></div></td></tr>`).join("");
}

function renderStaff() {
    document.getElementById("content").innerHTML =
        pageHeading("Usuarios y entrenadores", "Consulta del equipo con acceso al sistema", `<button class="button button-primary" type="button" data-action="new-staff">${icon("plus")}<span>Nuevo usuario</span></button>`) +
        `<section class="card table-card"><div class="table-wrap"><table><thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Permisos</th><th></th></tr></thead><tbody>${appState.staff.map(person =>
            `<tr><td><div class="table-name"><span class="avatar">${person.initials}</span><div><strong>${person.name}</strong><small>${person.email}</small></div></div></td><td>${person.role}</td><td><span class="status ${person.active ? "status-success" : "status-neutral"}">${person.active ? "Activo" : "Inactivo"}</span></td><td><button class="button" type="button" data-permissions="${person.id}">Gestionar</button></td><td><div class="row-actions"><button class="icon-button" type="button" data-staff-edit="${person.id}" title="Editar">${icon("edit")}</button><button class="icon-button" type="button" data-staff-delete="${person.id}" title="Desactivar">${icon("trash")}</button></div></td></tr>`
        ).join("")}</tbody></table></div></section>`;
    hydrateIcons(document.getElementById("content"));
}

function renderRoutines() {
    const selected = appState.routines.find(routine => routine.id === appState.selectedRoutineId) || appState.routines[0];
    if (selected) appState.selectedRoutineId = selected.id;
    const routineOptions = appState.routines.map(routine =>
        `<button class="routine-list-item ${routine.id === appState.selectedRoutineId ? "is-active" : ""}" type="button" data-routine-select="${routine.id}">
            <span><strong>${routine.name}</strong><small>${getRoutineClientNames(routine)}</small></span>
            <span class="routine-duration">${routine.durationWeeks} sem.</span>
        </button>`
    ).join("");
    document.getElementById("content").innerHTML =
        pageHeading("Rutinas de entrenamiento", "Consulta de programas y ejercicios por jornada", `<button class="button" type="button" data-action="assign-routine">${icon("users")}<span>Asignar cliente</span></button><button class="button button-primary" type="button" data-action="new-routine">${icon("plus")}<span>Nueva rutina</span></button>`) +
        `<div class="routine-layout">
            <aside class="routine-sidebar card">
                <header class="card-header"><h2>Mis rutinas</h2><small>${appState.routines.length} programas</small></header>
                <div class="routine-list">${routineOptions || '<p class="routine-empty">Todavía no hay rutinas.</p>'}</div>
            </aside>
            ${selected ? renderRoutineDetail(selected) : '<section class="card routine-detail-empty"><div><span data-icon="activity"></span><h2>Crea tu primera rutina</h2><p>Define un nombre y comienza a cargar ejercicios.</p></div></section>'}
        </div>`;
    hydrateIcons(document.getElementById("content"));
}

function getRoutineClientNames(routine) {
    const ids = routine.clientIds || [];
    const names = appState.clients.filter(client => ids.includes(client.id)).map(client => client.name);
    if (!names.length) return "Sin asignar";
    return names.length <= 2 ? names.join(", ") : `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}

function renderRoutineDetail(routine) {
    const clientNames = getRoutineClientNames(routine);
    const exerciseCount = routine.days.reduce((total, day) => total + day.exercises.length, 0);
    return `<section class="routine-detail">
        <header class="routine-detail-header card">
            <div><span class="routine-kicker">Rutina activa</span><h2>${routine.name}</h2><p>${routine.description}</p></div>
            <div class="routine-summary">
                <span><small>Clientes</small><strong>${clientNames}</strong></span>
                <span><small>Duración</small><strong>${routine.durationWeeks} semanas</strong></span>
                <span><small>Ejercicios</small><strong>${exerciseCount}</strong></span>
                <button class="icon-button" type="button" title="Editar rutina" data-routine-edit="${routine.id}">${icon("edit")}</button>
            </div>
        </header>
        <div class="routine-grid">${routine.days.map(day =>
            `<section class="routine-day">
                <header><h3>${day.name}</h3><button class="routine-add" type="button" title="Agregar ejercicio" data-exercise-add="${routine.id}:${day.id}">${icon("plus")}</button></header>
                <div class="exercise-list">${day.exercises.map(exercise =>
                    `<article class="exercise">
                        ${exercise.media ? `<img class="exercise-media" src="${escapeHtml(exercise.media)}" alt="">` : ""}
                        <div><strong>${escapeHtml(exercise.name)}</strong><span>${exercise.sets} series · ${escapeHtml(exercise.reps)}${typeof exercise.reps === "number" ? " rep." : ""}</span></div>
                        ${exercise.restSeconds ? `<small>${exercise.restSeconds}s descanso</small>` : ""}
                        <button class="exercise-delete" type="button" title="Eliminar ejercicio" data-exercise-delete="${routine.id}:${day.id}:${exercise.id}">${icon("trash")}</button>
                    </article>`
                ).join("") || '<div class="rest-day"><span>Descanso</span><small>Sin ejercicios</small></div>'}</div>
            </section>`
        ).join("")}</div>
    </section>`;
}

function renderLanding() {
    document.getElementById("content").innerHTML =
        pageHeading("Configuración de la landing page", "Vista de los entrenadores visibles en la web pública", `<button class="button button-primary" type="button" data-action="new-trainer">${icon("plus")}<span>Agregar entrenador</span></button>`) +
        `<div class="trainer-card-grid">${appState.staff.filter(p => p.role.toLowerCase().includes("entren")).map((person, i) =>
            `<article class="card trainer-card"><span class="avatar">${person.initials}</span><div><strong>${person.name}</strong><small>${adminData.landingSchedules[i % adminData.landingSchedules.length]}</small></div></article>`
        ).join("")}</div>`;
    hydrateIcons(document.getElementById("content"));
}

function renderStatistics() {
    const statistics = adminData.statistics;
    document.getElementById("content").innerHTML =
        pageHeading("Estadísticas e ingresos", "Diferencia entre ingresos esperados y efectivamente registrados", `<button class="button" type="button" data-action="export">${icon("download")}<span>Exportar reporte</span></button>`) +
        `<div class="metrics-grid">
            ${statistics.metrics.map(([label, value, change, iconName, tone]) =>
                `<article class="metric-card"><div class="metric-top"><span class="metric-label">${label}</span><span class="metric-icon">${icon(iconName)}</span></div><strong>${value}</strong><span class="metric-change ${tone}">${change}</span></article>`
            ).join("")}
        </div>
        <div class="dashboard-grid" style="margin-top:14px">
            <section class="card"><header class="card-header"><h2>Distribución por plan</h2><small>Clientes activos</small></header><div class="card-body"><div class="chart-bars">${statistics.planDistribution.map(plan => `<div class="bar-column"><div class="bar" style="height:${plan.height}%"></div><span>${plan.label}</span></div>`).join("")}</div></div></section>
            <section class="card"><header class="card-header"><h2>Estado de pagos</h2><small>${statistics.month}</small></header><div class="card-body"><div class="activity-list">${statistics.paymentStatus.map(item =>
                `<article class="activity-item"><span class="activity-marker">${icon(item.icon)}</span><div class="activity-copy"><strong>${item.title}</strong><span>${item.detail}</span></div></article>`
            ).join("")}</div></div></section>
        </div>`;
    hydrateIcons(document.getElementById("content"));
}

function renderSettings() {
    const settings = adminData.settings;
    document.getElementById("content").innerHTML =
        pageHeading("Configuración del sistema", "Preferencias generales del gimnasio") +
        `<div class="settings-grid">
            <section class="card"><header class="card-header"><h2>Información general</h2><small>Datos principales</small></header><div class="card-body"><div class="setting-row"><div class="setting-copy"><strong>Nombre del gimnasio</strong><span>${settings.gymName}</span></div><button class="button" type="button" data-action="edit-gym">Editar</button></div><div class="setting-row"><div class="setting-copy"><strong>Moneda</strong><span>${settings.currency}</span></div><button class="button" type="button" data-action="edit-gym">Editar</button></div></div></section>
            <section class="card"><header class="card-header"><h2>Planes comerciales</h2><small>Precios y disponibilidad</small></header><div class="card-body">${settings.plans.map(plan =>
                `<div class="setting-row"><div class="setting-copy"><strong>${plan.name}</strong><span>${plan.price}</span></div><button class="button" type="button" data-action="edit-plan">Editar</button></div>`
            ).join("")}</div></section>
            <section class="card"><header class="card-header"><h2>Preferencias</h2><small>Comportamiento del sistema</small></header><div class="card-body">${settings.preferences.map(preference =>
                `<div class="setting-row"><div class="setting-copy"><strong>${preference.name}</strong><span>${preference.description}</span></div><button class="toggle is-on" type="button" aria-label="Preferencia activa" data-action="visual-toggle"><i></i></button></div>`
            ).join("")}</div></section>
            <section class="card"><header class="card-header"><h2>Permisos</h2><small>Sistema independiente de roles</small></header><div class="card-body"><div class="setting-row"><div class="setting-copy"><strong>Administrador de permisos</strong><span>${settings.permissionsDescription}</span></div><button class="button" type="button" data-action="permissions">Administrar</button></div></div></section>
        </div>`;
}

const modalBackdrop = document.getElementById("modal-backdrop");
function openModal(title, body) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = body;
    modalBackdrop.hidden = false;
    hydrateIcons(modalBackdrop);
}
function closeModal() { modalBackdrop.hidden = true; }

function openVisualForm(title, fields, submitLabel = "Guardar") {
    openModal(title, `<form class="visual-edit-form form-grid">
        ${fields}
        <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${submitLabel}</button></div>
    </form>`);
    document.querySelector(".visual-edit-form").addEventListener("submit", event => {
        event.preventDefault();
        closeModal();
        toast("Vista previa", "Esta acción es meramente visual y no modifica datos.");
    });
}

function openClientProfile(clientId) {
    const client = appState.clients.find(item => item.id === clientId);
    if (!client) return;
    appState.selectedClientId = clientId;
    document.getElementById("content").innerHTML =
        `<button class="button" type="button" data-action="back-clients" style="margin-bottom:14px">← Volver a clientes</button>
        <div class="profile-grid"><aside class="card profile-card"><span class="avatar">${client.initials}</span><h2>${client.name}</h2><p>${client.email}</p><div class="profile-details"><div class="detail"><span>Teléfono</span><strong>${client.phone}</strong></div><div class="detail"><span>Estado</span><strong><span class="status ${statusClass(client.status)}">${client.status}</span></strong></div></div></aside>
        <div class="profile-content"><section class="card"><header class="card-header"><h2>Información de cuenta</h2><button class="button" type="button" data-action="edit-selected-client">${icon("edit")} Editar</button></header><div class="card-body info-grid"><div class="detail"><span>Plan contratado</span><strong>${client.plan}</strong></div><div class="detail"><span>Último pago</span><strong>${client.lastPayment}</strong></div><div class="detail"><span>Vencimiento</span><strong>${client.due}</strong></div></div></section>
        <section class="card"><header class="card-header"><h2>Historial de actividad</h2></header><div class="card-body activity-list"><article class="activity-item"><span class="activity-marker">${icon("credit-card")}</span><div class="activity-copy"><strong>Pago registrado</strong><span>${client.lastPayment}</span></div></article><article class="activity-item"><span class="activity-marker">${icon("activity")}</span><div class="activity-copy"><strong>Rutina asignada</strong><span>${adminData.defaults.profileRoutineDescription}</span></div></article></div></section></div></div>`;
    hydrateIcons(document.getElementById("content"));
}

function toast(title, message) {
    const toastElement = document.createElement("div");
    toastElement.className = "toast";
    toastElement.innerHTML = `<strong>${title}</strong><span>${message}</span>`;
    document.getElementById("toast-region").appendChild(toastElement);
    setTimeout(() => toastElement.remove(), 3200);
}

document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => navigate(button.dataset.section)));
document.getElementById("menu-button").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("is-open");
    document.getElementById("sidebar-overlay").classList.add("is-visible");
});
document.getElementById("sidebar-overlay").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("sidebar-overlay").classList.remove("is-visible");
});
document.getElementById("modal-close").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) closeModal(); });

document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.modalClose !== undefined) closeModal();
    if (button.dataset.section) navigate(button.dataset.section);
    if (button.dataset.action === "new-client" || button.dataset.action === "edit-selected-client" || button.dataset.clientEdit) {
        const clientId = button.dataset.clientEdit ? Number(button.dataset.clientEdit) : appState.selectedClientId;
        const client = clientId ? appState.clients.find(item => item.id === clientId) : null;
        openVisualForm(button.dataset.action === "new-client" ? "Nuevo cliente" : "Editar cliente", `
            <div class="form-group"><label>Nombre completo</label><input name="name" value="${client?.name || ""}" placeholder="Ej: Martín Rodríguez"></div>
            <div class="form-group"><label>Identificación</label><input name="identification" value="${client?.identification || ""}" placeholder="Ej: 4.123.456-7"></div>
            <div class="form-group"><label>Correo electrónico</label><input name="email" type="email" value="${client?.email || ""}" placeholder="cliente@email.com"></div>
            <div class="form-group"><label>Teléfono</label><input name="phone" value="${client?.phone || ""}" placeholder="099 123 456"></div>
            <div class="form-group"><label>Plan contratado</label><select name="plan">${adminData.planOptions.map(plan => `<option ${client?.plan === plan ? "selected" : ""}>${plan}</option>`).join("")}</select></div>
            <div class="form-group"><label>Estado de pago</label><select name="status">${adminData.statusOptions.map(status => `<option ${client?.status === status ? "selected" : ""}>${status}</option>`).join("")}</select></div>
        `, button.dataset.action === "new-client" ? "Crear cliente" : "Guardar cambios");
    }
    if (button.dataset.action === "new-staff" || button.dataset.action === "new-trainer" || button.dataset.staffEdit) {
        const person = button.dataset.staffEdit ? appState.staff.find(item => item.id === Number(button.dataset.staffEdit)) : null;
        openVisualForm(person ? "Editar usuario" : "Nuevo usuario", `
            <div class="form-group"><label>Nombre completo</label><input name="name" value="${person?.name || ""}" placeholder="Nombre y apellido"></div>
            <div class="form-group"><label>Correo electrónico</label><input name="email" type="email" value="${person?.email || ""}" placeholder="usuario@elitegym.com"></div>
            <div class="form-group"><label>Rol</label><select name="role">${adminData.staffRoles.map(role => `<option ${person?.role === role ? "selected" : ""}>${role}</option>`).join("")}</select></div>
        `, person ? "Guardar cambios" : "Crear usuario");
    }
    if (button.dataset.action === "new-routine" || button.dataset.routineEdit) {
        const routine = button.dataset.routineEdit ? appState.routines.find(item => item.id === Number(button.dataset.routineEdit)) : null;
        openVisualForm(routine ? "Editar rutina" : "Nueva rutina", `
            <div class="form-group full"><label>Nombre de la rutina</label><input name="name" value="${routine?.name || ""}" placeholder="Ej: Fuerza avanzada"></div>
            <fieldset class="form-group full client-checkboxes"><legend>Clientes asignados</legend>${appState.clients.map(client =>
                `<label><input type="checkbox" ${routine?.clientIds?.includes(client.id) ? "checked" : ""}><span>${client.name}</span></label>`
            ).join("")}</fieldset>
            <div class="form-group"><label>Duración</label><select name="durationWeeks">${adminData.routineDurations.map(weeks => `<option ${routine?.durationWeeks === weeks ? "selected" : ""}>${weeks} semanas</option>`).join("")}</select></div>
            <div class="form-group full"><label>Descripción</label><textarea name="description" placeholder="Objetivo y recomendaciones">${routine?.description || ""}</textarea></div>
        `, routine ? "Guardar cambios" : "Crear rutina");
    }
    if (button.dataset.action === "assign-routine") {
        openVisualForm("Asignar rutina", `
            <div class="form-group full"><label>Rutina</label><select>${appState.routines.map(routine => `<option ${routine.id === appState.selectedRoutineId ? "selected" : ""}>${routine.name}</option>`).join("")}</select></div>
            <fieldset class="form-group full client-checkboxes"><legend>Clientes</legend>${appState.clients.map(client => `<label><input type="checkbox"><span>${client.name}</span></label>`).join("")}</fieldset>
        `, "Asignar rutina");
    }
    if (button.dataset.exerciseAdd) {
        openVisualForm("Agregar ejercicio", `
            <div class="form-group full"><label>Ejercicio</label><input name="exercise" placeholder="Buscar ejercicio"></div>
            <div class="form-group"><label>Series</label><input name="sets" type="number" min="1" value="${adminData.defaults.exerciseSets}"></div>
            <div class="form-group"><label>Repeticiones o tiempo</label><input name="reps" value="${adminData.defaults.exerciseReps}"></div>
            <div class="form-group full"><label>Descanso (segundos)</label><input name="restSeconds" type="number" min="0" value="${adminData.defaults.exerciseRestSeconds}"></div>
        `, "Agregar ejercicio");
    }
    if (button.dataset.exerciseDelete) {
        openVisualForm("Eliminar ejercicio", `<div class="form-group full"><p>¿Deseas eliminar este ejercicio de la rutina?</p></div>`, "Eliminar");
    }
    if (button.dataset.action === "edit-gym") {
        openVisualForm("Editar información del gimnasio", `
            <div class="form-group full"><label>Nombre del gimnasio</label><input value="${adminData.settings.gymName}"></div>
            <div class="form-group full"><label>Moneda</label><input value="${adminData.settings.currency}"></div>
        `);
    }
    if (button.dataset.action === "edit-plan") {
        openVisualForm("Editar plan comercial", `
            <div class="form-group"><label>Nombre del plan</label><input value="Plan mensual"></div>
            <div class="form-group"><label>Precio</label><input value="$ 1100"></div>
        `);
    }
    if (button.dataset.action === "permissions" || button.dataset.permissions) {
        openVisualForm("Permisos de usuario", `
            <div class="form-group full"><label>Permisos disponibles</label><select multiple size="5">${adminData.settings.availablePermissions.map(permission =>
                `<option ${permission.selected ? "selected" : ""}>${permission.label}</option>`
            ).join("")}</select></div>
        `, "Guardar permisos");
    }
    if (button.dataset.action === "visual-toggle") {
        toast("Vista previa", "Esta preferencia es visual y no cambia de estado.");
    }
    if (button.dataset.action === "export") {
        toast("Reporte listo", "La exportación es una opción visual.");
    }
    if (button.dataset.clientPay) {
        openVisualForm("Marcar pago", `
            <div class="form-group full"><label>Fecha de pago</label><input type="date" value="2026-12-21"></div>
            <div class="form-group full"><label>Importe</label><input value="$ 1100"></div>
        `, "Registrar pago");
    }
    if (button.dataset.staffDelete) {
        openVisualForm("Desactivar usuario", `<div class="form-group full"><p>¿Deseas desactivar este usuario?</p></div>`, "Desactivar");
    }
    if (button.dataset.routineSelect) {
        appState.selectedRoutineId = Number(button.dataset.routineSelect);
        renderRoutines();
    }
    if (button.dataset.action === "back-clients") renderClients();
    if (button.dataset.clientView) openClientProfile(Number(button.dataset.clientView));
});

document.getElementById("search-shortcut").addEventListener("click", () => {
    if (appState.section !== "clients") navigate("clients");
    setTimeout(() => document.getElementById("client-search")?.focus(), 0);
});

document.getElementById("profile-button").addEventListener("click", () => {
    openVisualForm("Editar perfil", `
        <div class="form-group"><label>Nombre</label><input value="Alejandro Gómez"></div>
        <div class="form-group"><label>Correo electrónico</label><input type="email" value="alejandro@elitegym.com"></div>
        <div class="form-group full"><label>Contraseña</label><input type="password" placeholder="Nueva contraseña"></div>
    `);
});

hydrateIcons(document);
loadExerciseCatalog();
navigate("dashboard");
