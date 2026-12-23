BASE_PARAMS = {
    "center_latitude": "48.7164",
    "center_longitude": "21.2611",
    "radius_m": "50000",
    "limit": "100",
}


def search_nearby(client, **params):
    return client.get("/api/spots/nearby", params=BASE_PARAMS | params)
