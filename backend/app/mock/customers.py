from app.domain.customer import CustomerContact

# Customer 1 is the fixed demo user (frontend/src/api/mock/users.js). Customers 2 to 4 book the demo owner's
# spots; their first names and phones are copied from frontend/src/api/mock/ownerReservations.js. The last names
# are the ones app/db/seed.py stores; the owner only ever gets their initial.
MOCK_CUSTOMERS = {
    1: CustomerContact(first_name="Daniel", last_name="Drevený", phone="+421 900 123 456"),
    2: CustomerContact(first_name="Marek", last_name="Kováč", phone="+421 900 123 456"),
    3: CustomerContact(first_name="Jana", last_name="Horváthová", phone="+421 900 234 567"),
    4: CustomerContact(first_name="Peter", last_name="Novák", phone="+421 900 345 678"),
}
