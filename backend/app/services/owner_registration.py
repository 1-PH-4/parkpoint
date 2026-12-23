from app.repositories.spots import SpotRepository
from app.schemas.spot_creation import OwnerRegistrationCompletion


class OwnerRegistrationIncomplete(Exception):
    pass


class OwnerProviderTypeMismatch(Exception):
    pass


async def complete_owner_registration(
    repository: SpotRepository,
    completion: OwnerRegistrationCompletion,
) -> None:
    if not completion.steps_complete:
        raise OwnerRegistrationIncomplete
    registered_provider_type = await repository.get_owner_provider_type()
    if (
        registered_provider_type is not None
        and registered_provider_type != completion.provider_type
    ):
        raise OwnerProviderTypeMismatch
    await repository.complete_owner_registration(completion.provider_type)
