window.ELITE_ADMIN_DATA = {
    clients: [
        { id: 1, name: "Martín Rodríguez", email: "martin@email.com", phone: "099 123 456", plan: "Mensual", status: "Al día", due: "30 dic 2026", lastPayment: "30 nov 2026", initials: "MR" },
        { id: 2, name: "Laura Fernández", email: "laura@email.com", phone: "098 654 321", plan: "3 días / semana", status: "Atrasado", due: "18 dic 2026", lastPayment: "18 nov 2026", initials: "LF" },
        { id: 3, name: "Nicolás Pérez", email: "nicolas@email.com", phone: "094 555 220", plan: "Mensual", status: "Al día", due: "05 ene 2027", lastPayment: "05 dic 2026", initials: "NP" },
        { id: 4, name: "Camila Torres", email: "camila@email.com", phone: "091 222 880", plan: "Diario", status: "Por vencer", due: "23 dic 2026", lastPayment: "22 dic 2026", initials: "CT" },
        { id: 5, name: "Federico Silva", email: "federico@email.com", phone: "096 330 114", plan: "Mensual", status: "Atrasado", due: "12 dic 2026", lastPayment: "12 nov 2026", initials: "FS" },
        { id: 6, name: "Valentina López", email: "valentina@email.com", phone: "099 801 345", plan: "3 días / semana", status: "Al día", due: "02 ene 2027", lastPayment: "02 dic 2026", initials: "VL" }
    ],
    staff: [
        { id: 1, name: "Gastón", role: "Entrenador", email: "gaston@elitegym.com", active: true, initials: "GD" },
        { id: 2, name: "Manuela", role: "Entrenadora", email: "manuela@elitegym.com", active: true, initials: "MR" },
        { id: 3, name: "Sebastián", role: "Entrenador", email: "sebastian@elitegym.com", active: true, initials: "SA" },
        { id: 4, name: "Iván", role: "Recepción", email: "ivan@elitegym.com", active: true, initials: "IM" }
    ],
    routines: [
        {
            id: 1,
            name: "Fuerza avanzada",
            clientIds: [1, 4],
            description: "Programa orientado a ganar fuerza y masa muscular.",
            durationWeeks: 4,
            days: [
                { id: 1, name: "Lunes", exercises: [{ id: 11, name: "Press banca", sets: 4, reps: 10, restSeconds: 90 }, { id: 12, name: "Remo con mancuerna", sets: 4, reps: 12, restSeconds: 75 }] },
                { id: 2, name: "Martes", exercises: [{ id: 21, name: "Sentadilla", sets: 4, reps: 10, restSeconds: 120 }, { id: 22, name: "Peso muerto", sets: 3, reps: 8, restSeconds: 120 }] },
                { id: 3, name: "Miércoles", exercises: [{ id: 31, name: "Jalón al pecho", sets: 4, reps: 12, restSeconds: 75 }, { id: 32, name: "Curl bíceps", sets: 3, reps: 12, restSeconds: 60 }] },
                { id: 4, name: "Jueves", exercises: [{ id: 41, name: "Press militar", sets: 4, reps: 10, restSeconds: 90 }, { id: 42, name: "Elevaciones laterales", sets: 3, reps: 15, restSeconds: 60 }] },
                { id: 5, name: "Viernes", exercises: [{ id: 51, name: "Hip thrust", sets: 4, reps: 12, restSeconds: 90 }, { id: 52, name: "Extensión de cuádriceps", sets: 3, reps: 12, restSeconds: 60 }] },
                { id: 6, name: "Sábado", exercises: [{ id: 61, name: "Cardio", sets: 1, reps: "30 min", restSeconds: 0 }] },
                { id: 7, name: "Domingo", exercises: [] }
            ]
        },
        {
            id: 2,
            name: "Inicio completo",
            clientIds: [3, 6],
            description: "Rutina de adaptación para comenzar el entrenamiento.",
            durationWeeks: 6,
            days: [
                { id: 8, name: "Lunes", exercises: [{ id: 71, name: "Sentadilla goblet", sets: 3, reps: 12, restSeconds: 90 }] },
                { id: 9, name: "Martes", exercises: [] },
                { id: 10, name: "Miércoles", exercises: [{ id: 72, name: "Press de banca", sets: 3, reps: 10, restSeconds: 90 }, { id: 73, name: "Remo sentado", sets: 3, reps: 12, restSeconds: 75 }] },
                { id: 11, name: "Jueves", exercises: [] },
                { id: 12, name: "Viernes", exercises: [{ id: 74, name: "Peso muerto rumano", sets: 3, reps: 10, restSeconds: 120 }] },
                { id: 13, name: "Sábado", exercises: [] },
                { id: 14, name: "Domingo", exercises: [] }
            ]
        }
    ],
    activities: [
        { icon: "user-plus", title: "Nuevo cliente registrado", detail: "Valentina López se registró hace 15 minutos" },
        { icon: "credit-card", title: "Pago registrado", detail: "Martín Rodríguez abonó el plan mensual" },
        { icon: "activity", title: "Rutina asignada", detail: "Gastón asignó una rutina a Nicolás Pérez" },
        { icon: "badge", title: "Usuario creado", detail: "Iván Méndez fue agregado como recepción" }
    ],
    sectionMeta: {
        dashboard: ["Panel principal", "Dashboard"],
        clients: ["Gestión", "Clientes"],
        staff: ["Equipo", "Usuarios y entrenadores"],
        routines: ["Entrenamiento", "Rutinas"],
        landing: ["Contenido público", "Landing page"],
        statistics: ["Análisis", "Estadísticas e ingresos"],
        settings: ["Sistema", "Configuración"]
    },
    muscleOptions: ["abdominals","abductors","adductors","biceps","calves","forearms","glutes","hamstrings","lats","lower back","middle back","neck","quadriceps","shoulders","traps","triceps","chest"],
    statusOptions: ["Al día", "Atrasado", "Por vencer"],
    planOptions: ["Mensual", "Diario", "3 días / semana"],
    staffRoles: ["Administrador", "Entrenador", "Redes sociales", "Evaluador", "Recepción"],
    routineDurations: [2, 4, 6, 8, 12],
    weekDays: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
    landingSchedules: [
        "Lun a Vie · 08:00–18:00",
        "Lun a Sáb · 09:00–16:00",
        "Lun a Vie · 14:00–22:00"
    ],
    dashboard: {
        updatedDate: "21 de diciembre",
        metrics: [
            ["Clientes totales", "248", "12 nuevos este mes", "users", "good"],
            ["Pagos al día", "186", "75% del total", "credit-card", "good"],
            ["Pagos atrasados", "32", "8 más que el mes pasado", "clock", "bad"],
            ["Ingresos estimados", "$ 48.600", "Este período", "chart", "good"]
        ],
        incomeChart: {
            months: ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
            heights: [42, 56, 48, 70, 64, 82]
        }
    },
    statistics: {
        month: "Dic 2026",
        metrics: [
            ["Ingresos esperados", "$ 54.800", "Basado en pagos al día", "chart", "good"],
            ["Ingresos registrados", "$ 48.600", "88.7% del esperado", "credit-card", "good"],
            ["Clientes al día", "186", "75% del total", "users", "good"],
            ["Próximos vencimientos", "30", "Próximos 7 días", "clock", ""]
        ],
        planDistribution: [
            { label: "Mensual", height: 72 },
            { label: "3 días", height: 48 },
            { label: "Diario", height: 38 }
        ],
        paymentStatus: [
            { icon: "credit-card", title: "186 al día", detail: "75% del total" },
            { icon: "clock", title: "32 atrasados", detail: "13% del total" },
            { icon: "users", title: "30 por vencer", detail: "12% del total" }
        ]
    },
    settings: {
        gymName: "Elite Gym",
        currency: "Pesos uruguayos (UYU)",
        defaultAdminName: "Gastón",
        plans: [
            { name: "Plan mensual", price: "$ 1100" },
            { name: "Plan diario", price: "$ 100" },
            { name: "Plan 3 días / semana", price: "$ 700" }
        ],
        preferences: [
            { name: "Recordatorios de pago", description: "Notificar vencimientos próximos" },
            { name: "Notificaciones internas", description: "Actividad reciente del equipo" }
        ],
        permissionsDescription: "Solo el súper usuario puede asignarlos",
        availablePermissions: [
            { label: "Consultar clientes", selected: true },
            { label: "Gestionar pagos", selected: true },
            { label: "Administrar usuarios", selected: false },
            { label: "Asignar rutinas", selected: false },
            { label: "Editar landing page", selected: false }
        ]
    },
    defaults: {
        newClientDue: "30 dic 2026",
        newClientLastPayment: "Sin pagos",
        paymentDate: "21 dic 2026",
        exerciseSets: 3,
        exerciseReps: 10,
        exerciseRestSeconds: 60,
        profileRoutineDescription: "Programa de fuerza de 4 semanas"
    },
    exerciseTranslationPhrases: [
        ["Reverse Grip", "agarre invertido"], ["Wide-Grip", "agarre amplio"], ["Close-Grip", "agarre cerrado"],
        ["Barbell", "barra"], ["Dumbbell", "mancuerna"], ["Medicine Ball", "balón medicinal"],
        ["Kettlebell", "pesa rusa"], ["Cable", "polea"], ["Standing", "de pie"],
        ["Seated", "sentado"], ["Incline", "inclinado"], ["Decline", "declinado"],
        ["Hammer", "martillo"], ["Single", "una mano"], ["Alternating", "alternado"],
        ["Bent Over", "inclinado hacia adelante"], ["Push-Up", "flexión"], ["Pull-Up", "dominada"],
        ["Bench Press", "press de banca"], ["Squat", "sentadilla"], ["Deadlift", "peso muerto"],
        ["Leg Curl", "curl femoral"], ["Leg Press", "prensa de piernas"], ["Leg Extension", "extensión de pierna"],
        ["Lateral Raise", "elevación lateral"], ["Front Raise", "elevación frontal"], ["Overhead Press", "press por encima de la cabeza"],
        ["Shoulder Press", "press de hombros"], ["Military Press", "press militar"],
        ["Hip Thrust", "empuje de cadera"], ["Bicep Curl", "curl de bíceps"], ["Biceps Curl", "curl de bíceps"],
        ["Preacher Curl", "curl predicador"], ["Triceps", "tríceps"], ["Tricep", "tríceps"],
        ["Lunge", "zancada"], ["Lunges", "zancadas"], ["Row", "remo"], ["Pulldown", "jalón"],
        ["Pullover", "pullover"], ["Fly", "apertura"], ["Flyes", "aperturas"],
        ["Crunch", "encogimiento abdominal"], ["Sit-Up", "elevación de tronco"], ["Plank", "plancha"],
        ["Calf Raise", "elevación de gemelos"], ["Calves", "gemelos"], ["Push", "empuje"], ["Pull", "tirón"],
        ["Chest", "pecho"], ["Back", "espalda"], ["Shoulder", "hombro"], ["Arm", "brazo"],
        ["Leg", "pierna"], ["Knee", "rodilla"], ["Romanian", "rumana"]
    ]
};
