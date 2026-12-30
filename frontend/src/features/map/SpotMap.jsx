import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useNavigationType, useParams } from "react-router-dom";

import { APP_NOW } from "../../api/clock";
import { findSpot } from "../../api/spots";
import useBack from "../../hooks/useBack";
import { distanceMeters } from "../../lib/distance";
import { dayDiff, formatDay, formatTime, localIso, shiftHour } from "../../lib/formatDate";
import { strings } from "../../lib/strings";

import FilterSheet from "./FilterSheet";
import { filterSpots } from "./filterSpots";

import MapCanvas from "./MapCanvas";
import MapControls, { MapTypeButton, PredictionPill, PredictionTimePill } from "./MapControls";
import MapHeader from "./MapHeader";
import MapMessage from "./MapMessage";
import MapTypeSheet from "./MapTypeSheet";
import PredictionLegend from "./PredictionLegend";
import PredictionTimeSheet from "./PredictionTimeSheet";

import RecommendedError from "./RecommendedError";
import RecommendedSpots from "./RecommendedSpots";

import SearchScreen from "./SearchScreen";
import SpotPin from "./SpotPin";
import SpotSheet from "./SpotSheet";

import useCurrentPosition from "./useCurrentPosition";
import useFilters from "./useFilters";
import useGeolocation from "./useGeolocation";
import useMapType from "./useMapType";
import usePrediction from "./usePrediction";
import usePredictionLayer from "./usePredictionLayer";

import { useOnline, useSpots } from "./useMapData";

import useRecentSearches from "./useRecentSearches";

const locationMessages = {
    denied: strings.map.locationDenied,
    unavailable: strings.map.locationUnavailable,
};

const NO_SPOTS = [];

// "09:30" on a Košice day as an ISO string with the right offset.
const filterTime = ({ date, from }) => {
    const [hours, minutes] = from.split(":");

    return localIso(date, Number(hours) * 60 + Number(minutes));
};

// History entries whose detail has been on screen. Outside the component: the map unmounts for the booking.
const shownDetails = new Set();
// The card left through "Rezervovať": {key, spot}. The next map screen takes it back if it is the same history entry.
let bookedCard = null;

export default function SpotMap() {
    const online = useOnline();

    // /spots/:id is this same screen with the spot card expanded into the detail, so the map is not rebuilt between the two.
    const { id: detailId } = useParams();
    const route = useLocation();
    const navigate = useNavigate();
    const leaveDetail = useBack("/map");
    // Back from the booking is not an opening: the sheet (the detail, or the card left through "Rezervovať") is there
    // from the first frame. A tapped card and a freshly loaded link still slide up.
    const back = useNavigationType() === "POP";
    const [restored] = useState(() => back && !detailId && bookedCard?.key === route.key ? bookedCard.spot : null);
    useEffect(() => {
        bookedCard = null; // one chance only: a closed card, a reload or a tab switch never brings it back
    }, []);
    useEffect(() => {
        if (detailId) shownDetails.add(route.key);
    }, [detailId, route.key]);

    const [searchedPlace, setSearchedPlace] = useState(null);

    const spots = useSpots(
        online,
        searchedPlace?.position ?? null,
    );

    const location = useGeolocation();

    const filters = useFilters();

    const {
        recent,
        addRecent,
        clearRecent,
    } = useRecentSearches();

    // User position

    const detected = useCurrentPosition(
        !location.position,
    );

    const userPosition =
        location.position ?? detected.position;

    const positionStatus = userPosition
        ? "ready"
        : (
            location.status === "denied" ||
            location.status === "unavailable"
        )
            ? location.status
            : detected.status;

    const recommendationPosition =
        searchedPlace?.position ?? userPosition;

    const recommendationStatus = searchedPlace
        ? "ready"
        : positionStatus;

    // Filtered parking spots

    const visible = useMemo(
        () => filterSpots(
            spots.spots,
            filters.applied,
        ),
        [spots.spots, filters.applied],
    );

    const filterEmpty =
        spots.status === "ready" &&
        filters.applied !== null &&
        visible.length === 0;

    // Recommended parking spots

    const nearest = useMemo(() => {
        if (!recommendationPosition) {
            return [];
        }

        return visible
            .map((spot) => ({
                spot,

                rank: distanceMeters(
                    recommendationPosition,
                    spot.position,
                ),

                distance: userPosition
                    ? distanceMeters(
                        userPosition,
                        spot.position,
                    )
                    : null,
            }))
            .sort((a, b) => a.rank - b.rank)
            .slice(0, 9);

    }, [
        visible,
        recommendationPosition,
        userPosition,
    ]);

    // Search

    const [searchOpen, setSearchOpen] =
        useState(false);

    // Filters

    const [filtersOpen, setFiltersOpen] =
        useState(false);

    const [filtersClosing, setFiltersClosing] =
        useState(false);

    const [filtersKey, setFiltersKey] =
        useState(0);

    // Selected parking spot

    // Coming back from the booking to a detail that was opened from a card, that card is still the selected one.
    const [selectedSpotId, setSelectedSpotId] =
        useState(() => restored?.id ?? (route.state?.fromCard ? findSpot(detailId)?.id ?? null : null));

    const [spotClosing, setSpotClosing] =
        useState(false);

    const [spotKey, setSpotKey] =
        useState(0);

    // Map type selector

    const [mapTypeOpen, setMapTypeOpen] =
        useState(false);

    const [mapTypeClosing, setMapTypeClosing] =
        useState(false);

    const [mapTypeKey, setMapTypeKey] =
        useState(0);

    // Recommended spots animation

    const [rowIntro, setRowIntro] =
        useState(true);

    const sheetOpen =
        (filtersOpen && !filtersClosing) ||
        ((selectedSpotId !== null || detailId) && !spotClosing) ||
        (mapTypeOpen && !mapTypeClosing);

    // Map camera

    const [focus, setFocus] = useState({
        position: null,
        key: 0,
    });

    const searchRef = useRef(null);

    // Map instance and loading status

    const [mapState, setMapState] = useState({
        instance: null,
        status: "loading",
    });

    // Default and satellite map switching

    const {
        mapType,
        setMapType,
        satelliteError,
    } = useMapType(mapState.instance);

    // Prediction layer, for the time picked for it, else the start of the filtered time, else now

    const [predictionOn, setPredictionOn] =
        useState(false);

    const [predictionTimeOpen, setPredictionTimeOpen] =
        useState(false);

    // Remembers the filter it was picked with: a newly applied filter wins again.
    const [pickedTime, setPickedTime] =
        useState(null);

    let predictionAt = APP_NOW;

    if (pickedTime?.filter === filters.applied) {
        predictionAt = pickedTime.at;
    } else if (filters.applied) {
        predictionAt = filterTime(filters.applied);
    }

    const pickTime = (at) => {
        setPickedTime({ filter: filters.applied, at });
    };

    const hourEarlier = shiftHour(predictionAt, -1);

    const prediction = usePrediction(
        predictionOn,
        predictionAt,
        online,
    );

    const nothingInView = usePredictionLayer(
        mapState.instance,
        mapState.status === "ready",
        prediction.prediction,
        mapType,
    );

    // Satellite attribution layout

    const satelliteAttributionLayout =
        mapType === "satellite"
            ? `
                [&_.map-attribution]:absolute
                [&_.map-attribution]:left-3
                [&_.map-attribution]:mb-1
                ${predictionOn
                    ? "[&_.map-attribution]:bottom-17 [&_.map-attribution]:right-44"
                    : "[&_.map-attribution]:bottom-full [&_.map-attribution]:max-w-[calc(100%_-_5rem)]"}
            `
            : "";

    // Camera movement

    const flyTo = (position) => {
        setFocus((current) => ({
            position,
            key: current.key + 1,
        }));
    };

    // Return to user position

    const locate = () => {
        setSearchedPlace(null);

        if (userPosition) {
            flyTo(userPosition);
        }

        location.locate(flyTo);
    };

    // Close search

    const closeSearch = () => {
        setSearchOpen(false);

        requestAnimationFrame(() => {
            searchRef.current?.focus();
        });
    };

    // Select searched address

    const selectPlace = (place) => {
        addRecent(place);

        setSearchedPlace(place);

        flyTo(place.position);

        closeSearch();
    };

    // Selected parking spot

    // A restored card is there before the spots have loaded again.
    const selectedSpot = spots.spots.find((spot) => spot.id === selectedSpotId)
        ?? (restored?.id === selectedSpotId ? restored : undefined);

    // The spot of the card or of the detail.
    const sheetSpot = detailId
        ? spots.spots.find((spot) => String(spot.id) === detailId) ?? findSpot(detailId)
        : selectedSpot;

    const selectedPoint =
        sheetSpot && mapState.instance
            ? mapState.instance.project(
                sheetSpot.position,
            )
            : null;

    const selectSpot = (id) => {
        setSpotClosing(false);

        setSpotKey((key) => key + 1);

        setSelectedSpotId(id);
    };

    // An unknown address (a mistyped link) goes to the map. While the spots load, it may still turn up.
    if (detailId && !sheetSpot && spots.status !== "loading") {
        return <Navigate to="/map" replace />;
    }

    // Open map type selector

    const openMapType = () => {
        setSelectedSpotId(null);

        setSpotClosing(false);

        setFiltersOpen(false);

        setFiltersClosing(false);

        setMapTypeClosing(false);

        setMapTypeKey((key) => key + 1);

        setMapTypeOpen(true);
    };

    // Open filters

    const openFilters = () => {
        setMapTypeOpen(false);

        setMapTypeClosing(false);

        setSelectedSpotId(null);

        setSpotClosing(false);

        filters.open();

        setFiltersClosing(false);

        setFiltersKey((key) => key + 1);

        setFiltersOpen(true);
    };

    return (
        <section
            aria-label={strings.nav.map}
            // No overflow-hidden here: the sheets reach below this section, over the bottom navigation.
            className="relative flex h-full flex-col bg-surface"
        >
            {/* Main map */}

            <div
                inert={searchOpen}
                className={`
                    relative
                    min-h-0
                    flex-1
                    overflow-hidden
                    bg-surface-muted
                    ${satelliteAttributionLayout}
                `}
            >
                <MapCanvas
                    spots={predictionOn ? NO_SPOTS : visible}
                    userPosition={userPosition}
                    focusPosition={focus.position}
                    focusKey={focus.key}
                    onSpotClick={selectSpot}
                    selectedId={spotClosing ? undefined : sheetSpot?.id}
                    onMapState={setMapState}
                />

                {/* The status bar over the map is white. */}
                <div aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-safe-top bg-surface"/>

                {/* Search and top controls */}

                <div
                    className="pointer-events-none absolute inset-x-3 top-map-top z-10 flex flex-col items-start gap-3"
                >
                    <MapHeader
                        placeName={searchedPlace?.name ?? null}
                        filter={filters.applied}
                        searchRef={searchRef}
                        onOpenSearch={() => setSearchOpen(true)}
                        onOpenFilters={openFilters}
                    />

                    {/* Prediction */}

                    <div className="flex w-full items-start gap-2">
                        {/* Wraps: with a longer prediction time the time pill goes under Predikcia, not under the map type button. */}
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <PredictionPill
                                active={predictionOn}
                                onToggle={() => {
                                    setPredictionOn((on) => !on);
                                }}
                            />

                            {predictionOn && (
                                <PredictionTimePill
                                    time={`${formatDay(predictionAt, APP_NOW)} ${formatTime(predictionAt)}`}
                                    onOpen={() => {
                                        setPredictionTimeOpen(true);
                                    }}
                                    onEarlier={
                                        // Not before today, like in the calendar.
                                        dayDiff(hourEarlier, APP_NOW) >= 0
                                            ? () => pickTime(hourEarlier)
                                            : undefined
                                    }
                                    onLater={() => {
                                        pickTime(shiftHour(predictionAt, 1));
                                    }}
                                />
                            )}
                        </div>
                        <MapTypeButton onClick={openMapType}/>
                    </div>

                    {/* Map messages */}

                    <div className="pointer-events-auto flex w-full flex-col gap-2">
                        {online && mapState.status === "error" && (
                            <MapMessage status="error" onRetry={mapState.retry}>
                                {strings.map.basemapError}
                            </MapMessage>
                        )}

                        {satelliteError && (
                            <MapMessage status="error">
                                {strings.map.basemapError}
                            </MapMessage>
                        )}

                        {!online && (
                            <MapMessage status="offline">
                                {strings.map.offline}
                            </MapMessage>
                        )}

                        {online && prediction.status === "error" && (
                            <MapMessage
                                status="error"
                                onRetry={prediction.retry}
                            >
                                {strings.map.predictionError}
                            </MapMessage>
                        )}

                        {online && (prediction.status === "empty" || nothingInView) && (
                            <MapMessage status="empty">
                                {strings.map.predictionEmpty}
                            </MapMessage>
                        )}

                        {!predictionOn && spots.status === "empty" && (
                            <MapMessage status="empty">
                                {strings.map.empty}
                            </MapMessage>
                        )}

                        {!predictionOn && filterEmpty && (
                            <MapMessage status="empty">
                                {strings.map.filterEmpty}
                            </MapMessage>
                        )}

                        {!searchedPlace &&
                            locationMessages[location.status] && (
                                <MapMessage
                                    status="error"
                                    onRetry={locate}
                                >
                                    {locationMessages[location.status]}
                                </MapMessage>
                            )}
                    </div>
                </div>

                {/* Bottom controls */}

                <MapControls
                    onLocate={locate}
                    locating={location.status === "locating"}
                    map={mapState.instance}
                    ready={mapState.status === "ready"}
                    legend={predictionOn && <PredictionLegend mock={prediction.prediction?.is_mock} />}
                >
                    {/* Satellite attribution next to info button */}

                    {mapType === "satellite" && (
                        <div
                            className={`
                                absolute
                                left-12
                                flex
                                ${predictionOn ? "bottom-0 right-44" : "top-0 h-12 items-center"}
                            `}
                        >
                            <div
                                className={`
                                    pointer-events-auto
                                    flex
                                    ${predictionOn ? "flex-col" : "items-center whitespace-nowrap"}
                                    rounded-xs
                                    bg-surface/0
                                    text-on-ink
                                `}
                            >
                                <a
                                    href="https://mapy.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block shrink-0"
                                >
                                    <img
                                        src="https://api.mapy.com/img/api/logo.svg"
                                        alt="Mapy.com"
                                        width={100}
                                        height={30}
                                        className="
                                            block
                                            h-[30px]
                                            w-[100px]
                                            max-w-none
                                        "
                                    />
                                </a>

                                <a
                                    href="https://api.mapy.com/copyright"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="
                                        flex
                                        min-h-[30px]
                                        flex-col
                                        justify-center
                                        px-1
                                        text-micro
                                        font-medium
                                        hover:underline
                                    "
                                >
                                    {/* Side by side with the logo, 3px lower puts both on one baseline. */}
                                    <span className={"text-shadow-map-credit"+(predictionOn?"":" relative top-0.75")}>&copy; Seznam.cz, a. s., a &#271;al&scaron;&iacute;</span>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Recommended spots error */}

                    {!predictionOn &&
                        !sheetOpen &&
                        spots.status === "error" && (
                            <RecommendedError
                                onRetry={spots.retry}
                            />
                        )}

                    {/* Recommended parking spots */}

                    {!predictionOn &&
                        !filterEmpty &&
                        (
                            spots.status === "ready" ||
                            spots.status === "loading"
                        ) && (
                            <div
                                className={
                                    sheetOpen ? "invisible" : ""
                                }
                            >
                                <RecommendedSpots
                                    status={
                                        spots.status === "loading"
                                            ? "loading"
                                            : recommendationStatus
                                    }
                                    items={nearest}
                                    onSelect={selectSpot}
                                    animate={rowIntro}
                                    onIntroEnd={() => {
                                        setRowIntro(false);
                                    }}
                                />
                            </div>
                        )}
                </MapControls>
            </div>

            {/* Search screen */}

            <SearchScreen
                open={searchOpen}
                online={online}
                recent={recent}
                onClearRecent={clearRecent}
                onSelect={selectPlace}
                onClose={closeSearch}
            />

            {/* Filters */}

            {filtersOpen && (
                <FilterSheet
                    key={filtersKey}
                    filters={filters}
                    onClosing={setFiltersClosing}
                    onClose={() => {
                        setFiltersOpen(false);
                        setFiltersClosing(false);
                    }}
                />
            )}

            {/* Prediction time */}

            {predictionTimeOpen && (
                <PredictionTimeSheet
                    at={predictionAt}
                    onChange={pickTime}
                    onClose={() => {
                        setPredictionTimeOpen(false);
                    }}
                />
            )}

            {/* Map type selector */}

            {mapTypeOpen && (
                <MapTypeSheet
                    key={mapTypeKey}
                    value={mapType}
                    onChange={setMapType}
                    onClosing={setMapTypeClosing}
                    onClose={() => {
                        setMapTypeOpen(false);
                        setMapTypeClosing(false);
                    }}
                />
            )}

            {/* Parking spot detail */}

            {sheetSpot && (
                <SpotSheet
                    key={spotKey}
                    spot={sheetSpot}
                    expanded={Boolean(detailId)}
                    // spotKey 0: the restored card itself, not one tapped later.
                    instant={back && (detailId ? shownDetails.has(route.key) : restored !== null && spotKey === 0)}
                    onBook={detailId ? undefined : () => { bookedCard = { key: route.key, spot: sheetSpot }; }}
                    onExpand={() => navigate("/spots/" + sheetSpot.id, { state: { fromCard: true } })}
                    // Back to the card. A detail opened by a link has no card under it yet, so this one becomes it.
                    onCollapse={() => {
                        if (route.state?.fromCard) return navigate(-1);
                        setSelectedSpotId(sheetSpot.id);
                        navigate("/map", { replace: true });
                    }}
                    pin={
                        selectedPoint && (
                            <div
                                className="absolute"
                                style={{
                                    left: selectedPoint.x - 20,
                                    top: selectedPoint.y - 48,
                                }}
                            >
                                <SpotPin />
                            </div>
                        )
                    }
                    distance={
                        userPosition
                            ? distanceMeters(
                                userPosition,
                                sheetSpot.position,
                            )
                            : null
                    }
                    onClosing={setSpotClosing}
                    onClose={() => {
                        setSelectedSpotId(null);
                        setSpotClosing(false);
                        if (detailId) leaveDetail();
                    }}
                />
            )}
        </section>
    );
}