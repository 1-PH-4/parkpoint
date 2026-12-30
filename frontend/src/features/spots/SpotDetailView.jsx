import BookmarkButton from "../../components/BookmarkButton";
import DetailHeader from "../../components/DetailHeader";
import OfflineBanner from "../../components/OfflineBanner";
import { strings } from "../../lib/strings";
import { ErrorState } from "../bookings/BookingStates";
import PhotoScreen from "./PhotoScreen";
import PriceBar from "./PriceBar";
import SpotDetail from "./SpotDetail";
import { formatArea } from "./spotFormat";

const t=strings.spotDetail

// Detail miesta (mockup 3f), drawn from its props only. `status`: "loading", "error", "missing" or "ready" (with `spot`).
// Only the district is shown, never the street address: that stays secret until payment.
export default function SpotDetailView({spot,status,online=true,saved,onToggleSaved,onBook,onBack,onRetry}){
    const offline=!online&&<OfflineBanner>{strings.booking.offline}</OfflineBanner>
    if(status!=="ready"){
        return(
            <div className="flex h-full flex-col bg-surface">
                <DetailHeader title={t.detailTitle} onBack={onBack}/>
                {offline}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {status==="loading"&&<div role="status" aria-label={t.loading} className="h-55 bg-skeleton motion-safe:animate-skeleton"/>}
                    {status==="error"&&<ErrorState message={t.loadError} onRetry={onRetry}/>}
                    {status==="missing"&&<ErrorState message={t.gone}/>}
                </div>
            </div>
        )
    }
    return(
        <div className="flex h-full flex-col bg-surface motion-safe:animate-fade-up">
            {offline}
            <PhotoScreen
                title={t.detailTitle}
                onBack={onBack}
                name={spot.name}
                line={formatArea(spot.district,spot.city)}
                photos={spot.photos}
                overlay={<BookmarkButton saved={saved} pressed={saved} label={saved?t.saved:t.save} onClick={onToggleSaved}/>}
            >
                <SpotDetail spot={spot}/>
            </PhotoScreen>
            <PriceBar price={spot.price} onBook={onBook}/>
        </div>
    )
}
