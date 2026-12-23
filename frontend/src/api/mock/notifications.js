// Notifications with the Slovak texts of the 2.0 mockup (10a customer, 10b owner). They are static: no event of the app creates a new one.
// The backend API never returns Slovak: it sends `kind` with English title and body, so when the store switches to
// GET /api/notifications the frontend builds the Slovak title and body from `kind` (strings.js). Backend kinds today:
// code_released, code_changed, booking_cancelled, all of them in NotificationCard's icon map.
// The 10:50 one is later than the mock "now" (09:11) on purpose, it stays as in the design frame.
// Field names match the backend notification API; the static mock still supplies the UI data.
export const mockCustomerNotifications = [
    {
        id: 1,
        kind: "booking_ending",
        title: "Rezervácia končí o 10 minút",
        body: "Parkovisko na KVP, do 11:00.",
        created_at: "2026-12-14T10:50:00+01:00",
        is_read: false,
    },
    {
        id: 2,
        kind: "code_released",
        title: "Kód vstupu je dostupný",
        body: "Nájdete ho v detaile rezervácie.",
        created_at: "2026-12-14T07:55:00+01:00",
        is_read: false,
    },
    {
        id: 3,
        kind: "booking_starting",
        title: "Parkovanie začína o 08:00",
        body: "Parkovisko na KVP.",
        created_at: "2026-12-14T07:30:00+01:00",
        is_read: false,
    },
    {
        id: 4,
        kind: "booking_paid",
        title: "Rezervované za 2,40 €",
        body: "Parkovisko na KVP, 08:00 – 11:00.",
        created_at: "2026-12-14T07:21:00+01:00",
        is_read: false,
    },
    {
        id: 5,
        kind: "payment_failed",
        title: "Platba sa nepodarila",
        body: "Skúste inú platobnú metódu.",
        created_at: "2026-12-13T18:20:00+01:00",
        is_read: true,
    },
    {
        id: 6,
        kind: "code_changed",
        title: "Majiteľ zmenil kód vstupu",
        body: "Nájdete ho v detaile rezervácie.",
        created_at: "2026-12-13T09:40:00+01:00",
        is_read: true,
    },
    {
        id: 7,
        kind: "booking_cancelled",
        title: "Rezervácia bola stornovaná",
        body: "Garáž v Krásnej, vrátené 2,20 €.",
        created_at: "2026-11-23T12:00:00+01:00",
        is_read: true,
    },
    {
        id: 8,
        kind: "terms_changed",
        title: "Nové podmienky",
        body: "Prečítajte si zmeny.",
        created_at: "2026-11-20T10:00:00+01:00",
        is_read: true,
    },
];

export const mockOwnerNotifications = [
    {
        id: 101,
        kind: "new_booking",
        title: "Nová rezervácia",
        body: "Parkovisko na KVP, 19:00 – 22:00.",
        created_at: "2026-12-14T09:05:00+01:00",
        is_read: false,
    },
    {
        id: 102,
        kind: "listing_published",
        title: "Ponuka je zverejnená",
        body: "Dvor na Juhu.",
        created_at: "2026-12-14T08:40:00+01:00",
        is_read: true,
    },
    {
        id: 103,
        kind: "booking_cancelled",
        title: "Rezervácia bola stornovaná",
        body: "Parkovisko na KVP, 27. 11. 09:00 – 11:00.",
        created_at: "2026-12-13T14:10:00+01:00",
        is_read: true,
    },
    {
        id: 104,
        kind: "stripe_unfinished",
        title: "Dokončite overenie Stripe",
        body: "Inak vám nemôžeme vyplácať.",
        created_at: "2026-11-23T11:00:00+01:00",
        is_read: true,
    },
    {
        id: 105,
        kind: "registration_unfinished",
        title: "Dokončite registráciu",
        body: "Zaberie pár minút.",
        created_at: "2026-11-20T11:00:00+01:00",
        is_read: true,
    },
];

// Development scenario: "ready" or "empty" (the empty state of 11b).
export const mockNotificationsMode = "ready";
