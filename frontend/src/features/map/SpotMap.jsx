import { useMemo, useRef, useState } from "react";

import { APP_NOW } from "../../api/clock";
import { distanceMeters } from "../../lib/distance";
import { strings } from "../../lib/strings";

import FilterSheet from "./FilterSheet";
import { filterSpots } from "./filterSpots";

import MapCanvas from "./MapCanvas";
import MapControls, { PredictionPill } from "./MapControls";
import MapHeader from "./MapHeader";
import MapMessage from "./MapMessage";
import MapTypeSheet from "./MapTypeSheet";

import RecommendedError from "./RecommendedError";
import RecommendedSpots from "./RecommendedSpots";

import SearchScreen from "./SearchScreen";
import SpotPin from "./SpotPin";
import SpotSheet from "./SpotSheet";

import useCurrentPosition from "./useCurrentPosition";
import useFilters from "./useFilters";
import useGeolocation from "./useGeolocation";
import useMapType from "./useMapType";

import { useOnline, useSpots } from "./useMapData";

import useRecentSearches from "./useRecentSearches";

const locationMessages = {
    denied: strings.map.locationDenied,
    unavailable: strings.map.locationUnavailable,
};

export default function SpotMap() {
    const online = useOnline();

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

    const [selectedSpotId, setSelectedSpotId] =
        useState(null);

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
        (selectedSpotId !== null && !spotClosing) ||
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

    // Satellite attribution layout

    const satelliteAttributionLayout =
        mapType === "satellite"
            ? `
                [&_.map-attribution]:absolute
                [&_.map-attribution]:bottom-full
                [&_.map-attribution]:left-3
                [&_.map-attribution]:mb-1
                [&_.map-attribution]:max-w-[calc(100%_-_5rem)]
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

    const selectedSpot = spots.spots.find(
        (spot) => spot.id === selectedSpotId,
    );

    const selectedPoint =
        selectedSpot && mapState.instance
            ? mapState.instance.project(
                selectedSpot.position,
            )
            : null;

    const selectSpot = (id) => {
        setSpotClosing(false);

        setSpotKey((key) => key + 1);

        setSelectedSpotId(id);
    };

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
            className="relative flex h-full flex-col overflow-hidden bg-surface"
        >
            {/* Main map */}

            <div
                inert={searchOpen}
                className={`
                    relative
                    min-h-0
                    flex-1
                    bg-surface-muted
                    ${satelliteAttributionLayout}
                `}
            >
                <MapCanvas
                    spots={visible}
                    online={online}
                    userPosition={userPosition}
                    focusPosition={focus.position}
                    focusKey={focus.key}
                    onSpotClick={selectSpot}
                    onMapState={setMapState}
                />

                {/* Search and top controls */}

                <div
                    className="pointer-events-none absolute inset-x-3 top-map-top z-10 flex flex-col items-start gap-3"
                >
                    <MapHeader
                        placeName={searchedPlace?.name ?? null}
                        searchRef={searchRef}
                        onOpenSearch={() => setSearchOpen(true)}
                        onOpenFilters={openFilters}
                    />

                    {/* Prediction */}

                    <PredictionPill />

                    {/* Map messages */}

                    <div className="pointer-events-auto flex w-full flex-col gap-2">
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

                        {spots.status === "empty" && (
                            <MapMessage status="empty">
                                {strings.map.empty}
                            </MapMessage>
                        )}

                        {filterEmpty && (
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
                    onMapType={openMapType}
                    map={mapState.instance}
                    ready={mapState.status === "ready"}
                >
                    {/* Satellite attribution next to info button */}

                    {mapType === "satellite" && (
                        <div
                            className="
                                absolute
                                left-12
                                top-0
                                flex
                                h-touch
                                items-center
                            "
                        >
                            <div
                                className="
                                    pointer-events-auto
                                    flex
                                    items-center
                                    rounded-xs
                                    bg-surface/0
                                    text-ink
                                "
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
                                        whitespace-nowrap
                                        px-1
                                        text-micro
                                        font-medium
                                        hover:underline
                                    "
                                >
                                    <span>&copy; Seznam.cz</span>
                                    <span>a.s. a dal&scaron;&iacute;</span>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Recommended spots error */}

                    {!sheetOpen &&
                        spots.status === "error" && (
                            <RecommendedError
                                onRetry={spots.retry}
                            />
                        )}

                    {/* Recommended parking spots */}

                    {!filterEmpty &&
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
                                    date={
                                        filters.applied?.date ??
                                        APP_NOW.slice(0, 10)
                                    }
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

            {searchOpen && (
                <SearchScreen
                    online={online}
                    recent={recent}
                    onClearRecent={clearRecent}
                    onSelect={selectPlace}
                    onClose={closeSearch}
                />
            )}

            {/* Filters */}

            {filtersOpen && (
                <FilterSheet
                    key={filtersKey}
                    filters={filters}
                    onClosing={() => {
                        setFiltersClosing(true);
                    }}
                    onClose={() => {
                        setFiltersOpen(false);
                        setFiltersClosing(false);
                    }}
                />
            )}

            {/* Map type selector */}

            {mapTypeOpen && (
                <MapTypeSheet
                    key={mapTypeKey}
                    value={mapType}
                    onChange={setMapType}
                    onClosing={() => {
                        setMapTypeClosing(true);
                    }}
                    onClose={() => {
                        setMapTypeOpen(false);
                        setMapTypeClosing(false);
                    }}
                />
            )}

            {/* Parking spot detail */}

            {selectedSpot && (
                <SpotSheet
                    key={spotKey}
                    spot={selectedSpot}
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
                                selectedSpot.position,
                            )
                            : null
                    }
                    onClosing={() => {
                        setSpotClosing(true);
                    }}
                    onClose={() => {
                        setSelectedSpotId(null);
                        setSpotClosing(false);
                    }}
                />
            )}
        </section>
    );
}