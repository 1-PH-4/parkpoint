// Reservations of the owner's spots around the day of MOCK_NOW; they repeat mock/spotCalendar.js. spot_id points to mockOwnerSpots
// (same ids as spots.js), so an owner screen never shows a reservation at a spot the owner does not list.
// vehicle has the shape of mockVehicles. customer is what the server knows; api/ownerReservations.js cuts it down to what the
// owner may see. earnings is the owner's share of this reservation. shortcut: price x hours, because the commission is still open
// (specification, open question 2); the server will send the real figure.
const eva = { first_name: "Eva", last_name: "Bartošová", phone: "+421 900 345 678", avatar_color: "slate" };
const jana = { first_name: "Jana", last_name: "Horváthová", phone: "+421 900 234 567", avatar_color: "burgundy" };
const peter = { first_name: "Peter", last_name: "Sabol", phone: "+421 900 456 789", avatar_color: "ocean" };
const marek = { first_name: "Marek", last_name: "Kováč", phone: "+421 900 123 456", avatar_color: "indigo" };

const tiguan = { name: "Volkswagen Tiguan", plate: "KE 907 DH", color: "Biela", photo: "/mock-images/car-volkswagen-tiguan.jpg" };
const fabia = { name: "Škoda Fabia", plate: "KE 233 LM", color: "Červená", photo: null }; // no photo: the grey block with the car icon
const huracan = { name: "Lamborghini Huracán", plate: "KE 412 BC", color: "Modrá", photo: "/mock-images/car-lamborghini-huracan.jpg" };

const at = (day, time) => "2026-12-" + day + "T" + time + ":00+01:00";

export const mockOwnerReservations = [
    { id: 1, spot_id: 1, starts_at: at(14, "17:00"), ends_at: at(14, "18:00"), earnings: 2.5, vehicle: huracan, customer: marek },
    { id: 2, spot_id: 6, starts_at: at(14, "09:00"), ends_at: at(14, "10:30"), earnings: 0.9, vehicle: tiguan, customer: jana },
    { id: 3, spot_id: 6, starts_at: at(14, "13:00"), ends_at: at(14, "15:00"), earnings: 1.2, vehicle: fabia, customer: peter },
    { id: 4, spot_id: 1, starts_at: at(15, "17:30"), ends_at: at(15, "18:30"), earnings: 2.5, vehicle: tiguan, customer: jana },
    // Finished today.
    { id: 5, spot_id: 6, starts_at: at(14, "06:40"), ends_at: at(14, "08:10"), earnings: 0.9, vehicle: fabia, customer: eva },
    // Ended two days ago: the phone is still sent (it is hidden 30 days after the end).
    { id: 6, spot_id: 6, starts_at: at(12, "09:00"), ends_at: at(12, "11:00"), earnings: 1.2, vehicle: tiguan, customer: jana },
    // Across midnight; on 17. 12. the spot also has a second window.
    { id: 7, spot_id: 1, starts_at: at(16, "22:00"), ends_at: at(17, "01:00"), earnings: 7.5, vehicle: fabia, customer: peter },
];

// Development scenarios of the Prehľad screen: "ready", "empty", "error".
export const mockOwnerMode = "ready";
