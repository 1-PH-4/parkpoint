// Income of the owner: the last seven days (today last) and the totals.
// The figures agree: today is the last point, and week_total is the sum of this week's days (Monday to today):
// 10,20 + 14,60 + 8,45 + 10,85 = 44,10.
export const mockOwnerIncome = {
    days: [
        { date: "2026-11-20", amount: 13.3 },
        { date: "2026-11-21", amount: 15.5 },
        { date: "2026-11-22", amount: 8.9 },
        { date: "2026-11-23", amount: 10.2 },
        { date: "2026-11-24", amount: 14.6 },
        { date: "2026-11-25", amount: 8.45 },
        { date: "2026-11-26", amount: 10.85 },
    ],
    week_total: 44.1,
    month_total: 176.4,
};
