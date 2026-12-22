from app.domain.customer import CustomerContact

# Customer 1 is the fixed demo user (frontend/src/api/mock/users.js). Customers 2 to 4 book the demo owner's
# spots; their names and phones are copied from frontend/src/api/mock/ownerReservations.js.
MOCK_CUSTOMERS = {
    1: CustomerContact(first_name="Daniel", phone="+421 900 123 456"),
    2: CustomerContact(first_name="Marek", phone="+421 900 123 456"),
    3: CustomerContact(first_name="Jana", phone="+421 900 234 567"),
    4: CustomerContact(first_name="Peter", phone="+421 900 345 678"),
}
