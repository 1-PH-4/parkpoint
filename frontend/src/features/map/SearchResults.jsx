import { ClockCounterClockwise, MagnifyingGlass, MapPin } from "@phosphor-icons/react";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";
import MapMessage from "./MapMessage";
import PlaceRow from "./PlaceRow";

function EmptyState({icon:Icon,title,hint}){
    return(
        <div role="status" className="flex flex-col items-center gap-2 px-gutter pt-12 text-center">
            <span className="flex size-18 items-center justify-center rounded-full bg-surface-sunken text-ink-muted">
                <Icon size={32} weight="bold" aria-hidden="true"/>
            </span>
            <p className="max-w-65 text-heading">{title}</p>
            <p className="text-body-sm text-ink-muted">{hint}</p>
        </div>
    )
}

function Message({status,text,onRetry}){
    return(
        <div className="px-gutter pb-3">
            <MapMessage status={status} onRetry={onRetry}>{text}</MapMessage>
        </div>
    )
}

// What is shown under the search field, for every search state.
export default function SearchResults({query,online,search,recent,onClearRecent,onSelect,onFill}){
    const length=query.trim().length
    const rows=(places,icon)=>(
        <ul>
            {places.map((place,index)=>(
                <PlaceRow key={place.position.join()+index} place={place} icon={icon} onSelect={onSelect} onFill={onFill}/>
            ))}
        </ul>
    )

    // Offline: recent searches stay usable whatever is typed.
    if(length===0||!online){
        return(
            <>
                {!online&&<Message status="offline" text={strings.map.offline}/>}
                {recent.length===0
                    ?<EmptyState icon={ClockCounterClockwise} title={strings.search.historyEmpty} hint={strings.search.historyEmptyHint}/>
                    :(
                        <>
                            <div className="-mb-1.5 flex items-center justify-between pr-1 pl-gutter">
                                <h2 className="text-label text-ink-muted">{strings.search.recent}</h2>
                                <Button variant="text" onClick={onClearRecent}>{strings.search.clearRecent}</Button>
                            </div>
                            {rows(recent,ClockCounterClockwise)}
                        </>
                    )}
            </>
        )
    }

    // 3 is the minimum length useAddressSearch asks the API for.
    if(length<3) return <p className="px-gutter text-body-sm text-ink-muted">{strings.map.minimumCharacters}</p>
    if(search.status==="ready") return rows(search.results,MapPin)
    if(search.status==="empty") return <EmptyState icon={MagnifyingGlass} title={strings.map.noResults} hint={strings.map.noResultsHint}/>
    if(search.status==="error") return <Message status="error" text={strings.map.searchError} onRetry={search.retry}/>
    if(search.status==="unavailable") return <Message status="unavailable" text={strings.map.searchUnavailable}/>
    return <Message status="loading" text={strings.map.searching}/>
}
