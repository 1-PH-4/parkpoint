import DetailHeader from "../../components/DetailHeader";
import PhotoSwiper from "./PhotoSwiper";

// The shared screen of a place (mockups 3e, 14a, 14b, 3f, 5c): a white header with back and `title`, and a scrolling body that
// starts with a full-width 220px photo carrying `name` and a second `line`. `overlay` is what sits on the photo (a save button, a
// status badge) and positions itself; `children` is the content under the photo.
// It returns two siblings, so the parent is a full-height flex column and may add a sticky bar after it.
export default function PhotoScreen({title,onBack,name,line,photos,overlay,children}){
    return(
        <>
            <DetailHeader title={title} onBack={onBack}/>
            <div className="min-h-0 flex-1 overflow-y-auto pb-4">
                <div className="relative">
                    <PhotoSwiper spot={{name,photos}} height="h-55" dots="top-3 *:shadow-photo-dot"/>
                    {/* pointer-events-none: the fade and the text must not swallow a swipe over the photo. */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-photo-fade-card"/>
                    <div className="pointer-events-none absolute inset-x-4 bottom-4 text-on-ink">
                        <h2 className="truncate text-title-section tracking-title">{name}</h2>
                        <p className="truncate text-body-sm font-semibold">{line}</p>
                    </div>
                    {overlay}
                </div>
                {children}
            </div>
        </>
    )
}
