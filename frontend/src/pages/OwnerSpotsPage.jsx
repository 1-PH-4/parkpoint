import { mockOwnerSpots } from "../api/mock/ownerSpots";
import Button from "../components/Button";
import ScreenHeader from "../components/ScreenHeader";
import ListingCard from "../features/owner/ListingCard";
import { strings } from "../lib/strings";

// Moje miesta (owner). The primary "Pridať miesto" is pinned above the bottom navigation; it does nothing yet.
// shortcut: reads the mock directly; becomes an api call with the backend.
export default function OwnerSpotsPage(){
    return(
        <div className="flex h-full flex-col bg-surface-muted">
            <ScreenHeader title={strings.owner.spotsTitle} owner/>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex flex-col gap-3 p-4">
                    {mockOwnerSpots.map((spot)=><ListingCard key={spot.id} spot={spot}/>)}
                </div>
            </div>
            <div className="flex flex-none flex-col border-t border-border bg-surface p-4">
                <Button>{strings.owner.addSpot}</Button>
            </div>
        </div>
    )
}
