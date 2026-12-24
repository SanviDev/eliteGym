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
            fetch("/api/admin/exercises/custom"),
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
        pageHeading("Resumen general", `Datos actualizados al ${dashboard.updatedDate}`, `<button class="button" type="button" data-action="export"><span data-icon="download"></span><span>Exportar</span></button>`) +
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
        pageHeading("Clientes", "Consulta y gestión de socios del gimnasio", `<button class="button button-primary" type="button" data-action="new-client">${icon("plus")}<span>Nuevo cliente</span></button>`) +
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
        pageHeading("Usuarios y entrenadores", "Controla el equipo con acceso al sistema", `<button class="button button-primary" type="button" data-action="new-staff">${icon("plus")}<span>Nuevo usuario</span></button>`) +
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
        pageHeading("Rutinas de entrenamiento", "Organiza programas y ejercicios por jornada", `<button class="button" type="button" data-action="assign-routine">${icon("users")}<span>Asignar cliente</span></button><button class="button button-primary" type="button" data-action="new-routine">${icon("plus")}<span>Nueva rutina</span></button>`) +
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
        pageHeading("Configuración de la landing page", "Gestiona los entrenadores visibles en la web pública", `<button class="button button-primary" type="button" data-action="new-trainer">${icon("plus")}<span>Agregar entrenador</span></button>`) +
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
                `<div class="setting-row"><div class="setting-copy"><strong>${preference.name}</strong><span>${preference.description}</span></div><button class="toggle is-on" type="button" aria-label="Alternar"><i></i></button></div>`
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

function openClientModal(clientId = null) {
    const client = clientId ? appState.clients.find(item => item.id === clientId) : null;
    openModal(client ? "Editar cliente" : "Nuevo cliente", `<form id="client-form" class="form-grid">
        <div class="form-group"><label>Nombre completo</label><input name="name" required value="${client?.name || ""}" placeholder="Ej: Martín Rodríguez"></div>
        <div class="form-group"><label>Identificación</label><input name="identification" required value="${client?.identification || ""}" placeholder="Ej: 4.123.456-7"></div>
        <div class="form-group"><label>Correo electrónico</label><input name="email" type="email" required value="${client?.email || ""}" placeholder="cliente@email.com"></div>
        <div class="form-group"><label>Teléfono</label><input name="phone" required value="${client?.phone || ""}" placeholder="099 123 456"></div>
        <div class="form-group"><label>Plan contratado</label><select name="plan">${adminData.planOptions.map(plan => `<option ${client?.plan === plan ? "selected" : ""}>${plan}</option>`).join("")}</select></div>
        <div class="form-group"><label>Estado de pago</label><select name="status">${adminData.statusOptions.map(status => `<option ${client?.status === status ? "selected" : ""}>${status}</option>`).join("")}</select></div>
        <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${client ? "Guardar cambios" : "Crear cliente"}</button></div>
    </form>`);
    document.getElementById("client-form").addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.target));
        if (client) Object.assign(client, data);
        else appState.clients.unshift({ id: Date.now(), ...data, due: adminData.defaults.newClientDue, lastPayment: adminData.defaults.newClientLastPayment, initials: data.name.split(" ").map(word => word[0]).slice(0,2).join("").toUpperCase() });
        closeModal();
        filterClients();
        toast(client ? "Cliente actualizado" : "Cliente creado", "Los cambios se aplicaron correctamente.");
    });
}

function openRoutineModal(routineId = null) {
    const routine = routineId ? appState.routines.find(item => item.id === routineId) : null;
    const selectedClientIds = routine?.clientIds || [];
    openModal(routine ? "Editar rutina" : "Nueva rutina", `<form id="routine-form" class="form-grid">
        <div class="form-group full"><label>Nombre de la rutina</label><input name="name" required value="${routine?.name || ""}" placeholder="Ej: Fuerza avanzada"></div>
        <fieldset class="form-group full client-checkboxes"><legend>Clientes asignados</legend>${appState.clients.map(client =>
            `<label><input type="checkbox" name="clientIds" value="${client.id}" ${selectedClientIds.includes(client.id) ? "checked" : ""}><span>${client.name}</span></label>`
        ).join("")}</fieldset>
        <div class="form-group"><label>Duración</label><select name="durationWeeks">${adminData.routineDurations.map(weeks => `<option value="${weeks}" ${routine?.durationWeeks === weeks ? "selected" : ""}>${weeks} semanas</option>`).join("")}</select></div>
        <div class="form-group full"><label>Descripción</label><textarea name="description" placeholder="Objetivo y recomendaciones">${routine?.description || ""}</textarea></div>
        <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${routine ? "Guardar cambios" : "Crear rutina"}</button></div>
    </form>`);
    document.getElementById("routine-form").addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.target));
        const clientIds = [...new FormData(event.target).getAll("clientIds")].map(Number);
        if (routine) {
            Object.assign(routine, { name: data.name, clientIds, durationWeeks: Number(data.durationWeeks), description: data.description });
        } else {
            const days = adminData.weekDays.map((name, index) => ({ id: Date.now() + index, name, exercises: [] }));
            const newRoutine = { id: Date.now(), name: data.name, clientIds, durationWeeks: Number(data.durationWeeks), description: data.description, days };
            appState.routines.push(newRoutine);
            appState.selectedRoutineId = newRoutine.id;
        }
        closeModal();
        renderRoutines();
        toast(routine ? "Rutina actualizada" : "Rutina creada", "El programa quedó disponible en el listado.");
    });
}

function openExerciseModal(routineId, dayId) {
    openModal("Agregar ejercicio", `<div id="exercise-search-view">
        <div class="exercise-search-box">
            <label for="exercise-search">Buscar en el catálogo</label>
            <input id="exercise-search" type="search" autocomplete="off" placeholder="Ej: press banca, sentadilla, curl">
        </div>
        <div id="exercise-search-results" class="exercise-search-results"></div>
        <form id="exercise-form" class="form-grid">
            <input type="hidden" name="catalogExerciseId" id="catalog-exercise-id">
            <div class="form-group"><label>Series</label><input name="sets" type="number" min="1" max="20" required value="${adminData.defaults.exerciseSets}"></div>
            <div class="form-group"><label>Repeticiones o tiempo</label><input name="reps" required value="${adminData.defaults.exerciseReps}" placeholder="Ej: 10 o 30 min"></div>
            <div class="form-group full"><label>Descanso (segundos)</label><input name="restSeconds" type="number" min="0" max="600" value="${adminData.defaults.exerciseRestSeconds}"></div>
            <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" id="add-catalog-exercise" type="submit" disabled>Agregar ejercicio</button></div>
        </form>
    </div>
    <form id="new-exercise-form" class="form-grid" hidden>
        <button class="button exercise-back-button" type="button" id="exercise-back-search">← Volver al catálogo</button>
        <div class="form-group full"><label>Nombre</label><input name="name" required placeholder="Nombre del ejercicio"></div>
        <div class="form-group full"><label>Descripción</label><textarea name="description" placeholder="Técnica, indicaciones o recomendaciones"></textarea></div>
        <fieldset class="form-group full muscle-checkboxes"><legend>Músculos</legend>${appState.muscleOptions.map(muscle =>
            `<label><input type="checkbox" name="muscles" value="${muscle}"><span>${muscle}</span></label>`
        ).join("")}</fieldset>
        <div class="form-group full"><label>Foto o video</label><input name="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"></div>
        <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">Guardar ejercicio nuevo</button></div>
    </form>`);
    const searchInput = document.getElementById("exercise-search");
    const resultsContainer = document.getElementById("exercise-search-results");
    const selectedExerciseId = document.getElementById("catalog-exercise-id");
    const submitButton = document.getElementById("add-catalog-exercise");

    const renderResults = () => {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) {
            resultsContainer.innerHTML = '<p class="exercise-search-empty">Escribí el nombre de un ejercicio para buscarlo.</p>';
            selectedExerciseId.value = "";
            submitButton.disabled = true;
            return;
        }
        const normalizedQuery = normalizeExerciseText(query);
        const matches = appState.exerciseCatalog
            .map(exercise => {
                const searchableNames = [exercise.name, exercise.nameEs, ...(exercise.searchAliases || [])];
                const score = searchableNames.reduce((best, exerciseName) => {
                    const name = normalizeExerciseText(exerciseName);
                    if (name === normalizedQuery) return Math.max(best, 100);
                    if (name.startsWith(normalizedQuery)) return Math.max(best, 80);
                    if (name.includes(normalizedQuery)) return Math.max(best, 60);
                    const queryWords = normalizedQuery.split(" ").filter(Boolean);
                    const matchingWords = queryWords.filter(word => name.includes(word)).length;
                    return Math.max(best, matchingWords ? (matchingWords / queryWords.length) * 40 : 0);
                }, 0);
                return { exercise, score };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 8)
            .map(item => item.exercise);
        if (!matches.length) {
            resultsContainer.innerHTML = `<div class="exercise-no-results"><strong>Sin coincidencias</strong><p>No encontramos "${escapeHtml(searchInput.value)}" en el catálogo.</p><button class="button button-primary" type="button" id="show-new-exercise">Agregar ejercicio nuevo</button></div>`;
            document.getElementById("show-new-exercise").addEventListener("click", () => {
                document.getElementById("exercise-search-view").hidden = true;
                document.getElementById("new-exercise-form").hidden = false;
                document.querySelector("#new-exercise-form input[name='name']").value = searchInput.value.trim();
            });
            selectedExerciseId.value = "";
            submitButton.disabled = true;
            return;
        }
        resultsContainer.innerHTML = matches.map(exercise => {
            const image = exercise.images?.[0];
            return `<button class="exercise-result" type="button" data-catalog-exercise="${escapeHtml(exercise.id)}">
                ${image ? `<img src="${escapeHtml(image)}" alt="">` : '<span class="exercise-result-placeholder">Sin imagen</span>'}
                <span><strong>${escapeHtml(exercise.nameEs || exercise.name)}</strong><small>${exercise.nameEs && exercise.nameEs !== exercise.name ? `${escapeHtml(exercise.name)} · ` : ""}${escapeHtml((exercise.searchAliases || []).slice(0, 2).join(" / ") || (exercise.primaryMuscles || []).join(", ") || "Músculos no definidos")}</small></span>
            </button>`;
        }).join("");
        resultsContainer.querySelectorAll("[data-catalog-exercise]").forEach(button => {
            button.addEventListener("click", () => {
                resultsContainer.querySelectorAll(".exercise-result").forEach(item => item.classList.remove("is-selected"));
                button.classList.add("is-selected");
                selectedExerciseId.value = button.dataset.catalogExercise;
                submitButton.disabled = false;
            });
        });
    };
    searchInput.addEventListener("input", renderResults);
    renderResults();

    document.getElementById("exercise-back-search").addEventListener("click", () => {
        document.getElementById("new-exercise-form").hidden = true;
        document.getElementById("exercise-search-view").hidden = false;
    });

    document.getElementById("exercise-form").addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.target));
        const routine = appState.routines.find(item => item.id === routineId);
        const day = routine?.days.find(item => item.id === dayId);
        const catalogExercise = appState.exerciseCatalog.find(item => item.id === data.catalogExerciseId);
        if (!day || !catalogExercise) return;
        const reps = /^\\d+$/.test(data.reps) ? Number(data.reps) : data.reps;
        day.exercises.push({
            id: Date.now(),
            catalogExerciseId: catalogExercise.id,
            name: catalogExercise.nameEs || catalogExercise.name,
            sets: Number(data.sets),
            reps,
            restSeconds: Number(data.restSeconds),
            muscles: catalogExercise.primaryMuscles || [],
            description: catalogExercise.description || (catalogExercise.instructions || []).join(" "),
            media: catalogExercise.images?.[0] || null
        });
        closeModal();
        renderRoutines();
        toast("Ejercicio agregado", `${catalogExercise.nameEs || catalogExercise.name} fue incorporado a la rutina.`);
    });

    document.getElementById("new-exercise-form").addEventListener("submit", async event => {
        event.preventDefault();
        const form = event.target;
        const submit = form.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            const formData = new FormData(form);
            formData.set("muscles", JSON.stringify(formData.getAll("muscles")));
            const response = await fetch("/api/admin/exercises/custom", { method: "POST", body: formData });
            const exercise = await response.json();
            if (!response.ok) throw new Error(exercise.error || "No se pudo guardar el ejercicio");
            appState.exerciseCatalog.push(exercise);
            const routine = appState.routines.find(item => item.id === routineId);
            const day = routine?.days.find(item => item.id === dayId);
            if (day) {
                day.exercises.push({
                    id: Date.now(),
                    catalogExerciseId: exercise.id,
                    name: exercise.name,
                    sets: adminData.defaults.exerciseSets,
                    reps: adminData.defaults.exerciseReps,
                    restSeconds: adminData.defaults.exerciseRestSeconds,
                    muscles: exercise.primaryMuscles || [],
                    description: exercise.description || "",
                    media: exercise.images?.[0] || null
                });
            }
            closeModal();
            renderRoutines();
            toast("Ejercicio nuevo guardado", `${exercise.name} quedó disponible en el catálogo.`);
        } catch (error) {
            toast("No se pudo guardar", error.message);
        } finally {
            submit.disabled = false;
        }
    });
}

function openStaffModal(staffId = null) {
    const person = staffId ? appState.staff.find(item => item.id === staffId) : null;
    const customRole = person?.role && ![...adminData.staffRoles, "Otros"].includes(person.role);
    openModal(person ? "Editar usuario" : "Nuevo usuario", `<form id="staff-form" class="form-grid">
        <div class="form-group"><label>Nombre completo</label><input name="name" required value="${person?.name || ""}" placeholder="Nombre y apellido"></div>
        <div class="form-group"><label>Correo electrónico</label><input name="email" type="email" required value="${person?.email || ""}" placeholder="usuario@elitegym.com"></div>
        <div class="form-group"><label>Rol</label><select name="role" id="role-select">${adminData.staffRoles.map(role => `<option ${person?.role === role ? "selected" : ""}>${role}</option>`).join("")}<option ${customRole ? "selected" : ""}>Otros</option></select></div>
        <div class="form-group" id="custom-role-group" ${customRole ? "" : "hidden"}><label>Rol personalizado</label><input name="customRole" value="${customRole ? person.role : ""}"></div>
        <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${person ? "Guardar cambios" : "Crear usuario"}</button></div>
    </form>`);
    const roleSelect = document.getElementById("role-select");
    roleSelect.addEventListener("change", () => document.getElementById("custom-role-group").hidden = roleSelect.value !== "Otros");
    document.getElementById("staff-form").addEventListener("submit", event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.target));
        const role = data.role === "Otros" ? data.customRole : data.role;
        if (person) Object.assign(person, { name: data.name, email: data.email, role });
        else appState.staff.unshift({ id: Date.now(), name: data.name, email: data.email, role, active: true, initials: data.name.split(" ").map(word => word[0]).slice(0,2).join("").toUpperCase() });
        closeModal();
        renderStaff();
        toast(person ? "Usuario actualizado" : "Usuario creado", "Los cambios se aplicaron correctamente.");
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
    if (button.dataset.action === "new-client" || button.dataset.action === "edit-gym" || button.dataset.action === "edit-plan" || button.dataset.action === "permissions") {
        if (button.dataset.action === "new-client") openClientModal();
        else openModal({ "edit-gym": "Editar información del gimnasio", "edit-plan": "Editar plan comercial", permissions: "Administrar permisos" }[button.dataset.action],
            `<div class="form-grid"><div class="form-group full"><label>${button.dataset.action === "permissions" ? "Usuario" : "Información"}</label><input class="field" value="${button.dataset.action === "permissions" ? adminData.settings.defaultAdminName : adminData.settings.gymName}"></div><div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="button" data-modal-save>Guardar</button></div></div>`);
    }
    if (button.dataset.action === "new-staff" || button.dataset.action === "new-trainer") openStaffModal();
    if (button.dataset.action === "new-routine") openRoutineModal();
    if (button.dataset.action === "assign-routine") {
        openModal("Asignar rutina", `<form id="assign-routine-form" class="form-grid">
            <div class="form-group full"><label>Rutina</label><select name="routineId" id="assign-routine-select">${appState.routines.map(routine => `<option value="${routine.id}" ${routine.id === appState.selectedRoutineId ? "selected" : ""}>${routine.name}</option>`).join("")}</select></div>
            <fieldset class="form-group full client-checkboxes"><legend>Clientes</legend><div id="assign-client-options"></div></fieldset>
            <div class="modal-footer full"><button class="button" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">Asignar rutina</button></div>
        </form>`);
        const routineSelect = document.getElementById("assign-routine-select");
        const clientOptions = document.getElementById("assign-client-options");
        const renderAssignmentClients = () => {
            const routine = appState.routines.find(item => item.id === Number(routineSelect.value));
            const selectedIds = routine?.clientIds || [];
            clientOptions.innerHTML = appState.clients.map(client =>
                `<label><input type="checkbox" name="clientIds" value="${client.id}" ${selectedIds.includes(client.id) ? "checked" : ""}><span>${client.name}</span></label>`
            ).join("");
        };
        routineSelect.addEventListener("change", renderAssignmentClients);
        renderAssignmentClients();
        document.getElementById("assign-routine-form").addEventListener("submit", event => {
            event.preventDefault();
            const data = Object.fromEntries(new FormData(event.target));
            const routine = appState.routines.find(item => item.id === Number(data.routineId));
            if (routine) {
                routine.clientIds = [...new FormData(event.target).getAll("clientIds")].map(Number);
                appState.selectedRoutineId = routine.id;
                closeModal();
                renderRoutines();
                toast("Rutina asignada", `${routine.name} quedó asignada a ${routine.clientIds.length} cliente${routine.clientIds.length === 1 ? "" : "s"}.`);
            }
        });
    }
    if (button.dataset.action === "export") toast("Reporte listo", "La exportación se preparó correctamente.");
    if (button.dataset.routineSelect) {
        appState.selectedRoutineId = Number(button.dataset.routineSelect);
        renderRoutines();
    }
    if (button.dataset.routineEdit) openRoutineModal(Number(button.dataset.routineEdit));
    if (button.dataset.exerciseAdd) {
        const [routineId, dayId] = button.dataset.exerciseAdd.split(":").map(Number);
        openExerciseModal(routineId, dayId);
    }
    if (button.dataset.exerciseDelete) {
        const [routineId, dayId, exerciseId] = button.dataset.exerciseDelete.split(":").map(Number);
        const routine = appState.routines.find(item => item.id === routineId);
        const day = routine?.days.find(item => item.id === dayId);
        if (day) {
            day.exercises = day.exercises.filter(exercise => exercise.id !== exerciseId);
            renderRoutines();
            toast("Ejercicio eliminado", "La rutina fue actualizada.");
        }
    }
    if (button.dataset.action === "back-clients") renderClients();
    if (button.dataset.action === "edit-selected-client") openClientModal(appState.selectedClientId);
    if (button.dataset.clientView) openClientProfile(Number(button.dataset.clientView));
    if (button.dataset.clientEdit) openClientModal(Number(button.dataset.clientEdit));
    if (button.dataset.clientPay) {
        const client = appState.clients.find(item => item.id === Number(button.dataset.clientPay));
        if (client) { client.status = adminData.statusOptions[0]; client.lastPayment = adminData.defaults.paymentDate; filterClients(); toast("Pago registrado", `La cuenta de ${client.name} fue actualizada.`); }
    }
    if (button.dataset.staffEdit) openStaffModal(Number(button.dataset.staffEdit));
    if (button.dataset.staffDelete) {
        const person = appState.staff.find(item => item.id === Number(button.dataset.staffDelete));
        if (person) { person.active = false; renderStaff(); toast("Usuario desactivado", `${person.name} ya no tiene acceso activo.`); }
    }
    if (button.dataset.permissions) openModal("Permisos de usuario", `<div class="form-grid"><div class="form-group full"><label>Permisos disponibles</label><select multiple size="5">${adminData.settings.availablePermissions.map(permission =>
        `<option ${permission.selected ? "selected" : ""}>${permission.label}</option>`
    ).join("")}</select></div><div class="modal-footer full"><button class="button" type="button" data-modal-close>Cerrar</button><button class="button button-primary" type="button" data-modal-save>Guardar permisos</button></div></div>`);
    if (button.hasAttribute("data-modal-save")) { closeModal(); toast("Cambios guardados", "La información fue actualizada."); }
    if (button.classList.contains("toggle")) button.classList.toggle("is-on");
});

document.getElementById("search-shortcut").addEventListener("click", () => {
    if (appState.section !== "clients") navigate("clients");
    setTimeout(() => document.getElementById("client-search")?.focus(), 0);
});

hydrateIcons(document);
loadExerciseCatalog();
navigate("dashboard");
