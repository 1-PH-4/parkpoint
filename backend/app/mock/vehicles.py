from app.domain.vehicle import Vehicle, VehicleFields

# The demo customer's vehicles, copied from frontend/src/api/mock/vehicles.js (the same rows as app/db/seed.py).
MOCK_VEHICLES = (
    Vehicle(
        id=1,
        fields=VehicleFields(
            brand="Lamborghini",
            model="Huracán",
            plate="KE 456 CD",
            color="Modrá",
            year=2016,
            photo="/mock-images/car-lamborghini-huracan.jpg",
        ),
        is_default=True,
    ),
    Vehicle(
        id=2,
        fields=VehicleFields(
            brand="Volkswagen",
            model="Tiguan",
            plate="BA 123 AB",
            color="Biela",
            year=2022,
            photo="/mock-images/car-volkswagen-tiguan.jpg",
        ),
        is_default=False,
    ),
)
