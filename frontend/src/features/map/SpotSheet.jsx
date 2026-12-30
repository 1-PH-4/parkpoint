import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import BookmarkButton from "../../components/BookmarkButton";
import BottomSheet from "../../components/BottomSheet";
import useOwnTouchMove from "../../hooks/useOwnTouchMove";
import useSavedSpots from "../../hooks/useSavedSpots";
import { formatDistance } from "../../lib/distance";
import { strings } from "../../lib/strings";
import PhotoSwiper from "../spots/PhotoSwiper";
import PriceBar from "../spots/PriceBar";
import SpotDetail from "../spots/SpotDetail";
import useCardStretch from "./useCardStretch";

const t=strings.spotDetail

// The spot card (design.md, Spot card; mockup 1c) and, `expanded`, the spot detail (1d): one sheet, so the name, the photo and the
// bottom bar stay the same and the detail grows in between. `distance` is in metres from the user, or null while unknown.
// `pin` is the selected pin, drawn by the parent above the scrim.
export default function SpotSheet({spot,distance,expanded,instant,onBook,pin,onExpand,onCollapse,onClosing,onClose}){
    const navigate=useNavigate()
    const {isSaved,toggle}=useSavedSpots()
    const saved=isSaved(spot.id)
    const rootRef=useRef(null)
    const areaRef=useRef(null)
    useOwnTouchMove(rootRef,"y")
    const stretch=useCardStretch(areaRef)
    // The hint jumps once; a card that was touched or opened never jumps (again), nor does one the user returns to.
    const [quiet,setQuiet]=useState(expanded||instant)
    // True once the sheet has come to rest: the jump must not mix with the opening.
    const [opened,setOpened]=useState(false)

    return(
        // The spot name is content, not a sheet title, so it only labels the dialog.
        <BottomSheet coverNav overMap card ariaLabel={spot.name} overlay={pin}
            stretch={stretch} expanded={expanded} instant={instant} onSettle={(open)=>{
                setOpened(true)
                if(open!==expanded) (open?onExpand:onCollapse)()
            }} onClosing={onClosing} onClose={onClose}>
            {({cardDrag,closing,stretchTo})=>(
            <div ref={rootRef} {...cardDrag} onPointerDownCapture={()=>setQuiet(true)} className="flex touch-none flex-col">
                {/* The part that bounces: it hints that the card can be pulled up. The white strip under it fills the gap it leaves. */}
                <div onAnimationEnd={()=>setQuiet(true)} className={"relative flex flex-col rounded-t-sheet bg-surface shadow-sheet-map after:absolute after:inset-x-0 after:top-full after:h-6 after:bg-surface"+(opened&&!expanded&&!closing&&!quiet?" motion-safe:animate-nudge":"")}>
                    <div>
                        {/* `relative`: the tap area of the handle fills this box, so it is as high as the header. */}
                        <div className="relative">
                            {/* The handle is a button, so the detail opens without dragging too. Its tap area (::before) is the whole header. */}
                            <button
                                type="button"
                                aria-label={expanded?t.closeDetail:strings.map.showDetail}
                                aria-expanded={expanded}
                                onClick={()=>{
                                    setQuiet(true)
                                    stretchTo(!expanded)
                                }}
                                className="mx-auto block w-10 rounded-full pt-2 before:absolute before:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                                <span aria-hidden="true" className="block h-1.25 rounded-full bg-sheet-handle"/>
                            </button>
                            <div className="flex items-center gap-1 pt-2 pr-2 pb-3 pl-5">
                                <div className="min-w-0 flex-1">
                                    <h2 className="truncate text-title-section tracking-title">{spot.name}</h2>
                                    <p className="truncate text-body-sm text-ink-secondary">{distance===null?spot.district:spot.district+" · "+formatDistance(distance)}</p>
                                </div>
                                {/* z-10: above the tap area of the handle. */}
                                <div className="relative z-10">
                                    <BookmarkButton plain saved={saved} pressed={saved} label={saved?t.saved:t.save} onClick={()=>toggle(spot.id)}/>
                                </div>
                            </div>
                        </div>
                        <div className="mx-4 overflow-hidden rounded-lg">
                            <PhotoSwiper spot={spot} height="h-card-photo" dots="top-3 *:shadow-photo-dot"/>
                        </div>
                    </div>
                    {/* Grows from nothing with the finger (useCardStretch). */}
                    <div ref={areaRef} inert={!expanded} className="h-0 overflow-hidden overscroll-contain data-scrolls:touch-pan-y data-scrolls:overflow-y-auto">
                        <div className="flow-root">
                            <SpotDetail spot={spot}/>
                        </div>
                    </div>
                    <div className="h-4 shrink-0"/>
                </div>
                <PriceBar price={spot.price} onBook={()=>{
                    onBook?.()
                    navigate("/spots/"+spot.id+"/book")
                }}/>
            </div>
            )}
        </BottomSheet>
    )
}
