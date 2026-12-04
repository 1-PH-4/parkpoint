import { useMemo, useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";

import { strings } from "../../lib/strings";
import MapCanvas from "./MapCanvas";
import MapMessage from "./MapMessage";
import { useAddressSearch, useOnline, useSpots } from "./useMapData";

function getAddress(place) {
    return [...new Set([place.name, place.location].filter(Boolean))]
        .join(", ");
}

export default function SpotMap() {
    const online = useOnline();
    const spots = useSpots(online);

    const [query, setQuery] = useState("");
    const [selectedPlace, setSelectedPlace] = useState(null);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);

    const search = useAddressSearch(query, selectedPlace, online);

    const selectedPosition = useMemo(
        () => selectedPlace
            ? [selectedPlace.position.lon, selectedPlace.position.lat]
            : null,
        [selectedPlace],
    );

    const selectPlace = (place) => {
        setSelectedPlace(place);
        setQuery(getAddress(place));
        setSuggestionsOpen(false);
    };

    const clearSearch = () => {
        setQuery("");
        setSelectedPlace(null);
        setSuggestionsOpen(false);
    };

    const showResults =
        suggestionsOpen && search.status === "ready";

    const searchMessages = {
        loading: strings.map.searching,
        empty: strings.map.noResults,
        error: strings.map.searchError,
        unavailable: strings.map.searchUnavailable,
    };

    const spotsMessages = {
        loading: strings.map.loading,
        error: strings.map.error,
        empty: strings.map.empty,
    };

    const searchMessage = searchMessages[search.status];

    return (
        <section
            aria-label={strings.nav.map}
            className="fixed inset-x-0 top-0 flex h-dvh flex-col overflow-hidden bg-surface"
        >
            <header className="z-20 shrink-0 border-b border-border bg-surface p-4">
                <div className="mx-auto w-full max-w-xl">
                    <h1 className="mb-3 text-center font-sans text-title-lg font-extrabold tracking-tight text-accent">
                        {strings.map.title}
                    </h1>

                    <div className="relative">
                        <div className="flex min-h-14 items-center gap-2 rounded-full border-2 border-border-strong bg-surface pl-4 pr-1 focus-within:border-accent">
                            <MagnifyingGlass
                                size={20}
                                weight="bold"
                                aria-hidden="true"
                                className="shrink-0 text-ink-muted"
                            />

                            <label htmlFor="map-address" className="sr-only">
                                {strings.map.searchLabel}
                            </label>

                            <input
                                id="map-address"
                                type="text"
                                inputMode="search"
                                enterKeyHint="search"
                                autoComplete="off"
                                spellCheck={false}
                                value={query}
                                placeholder={strings.map.searchPlaceholder}
                                aria-controls={
                                    showResults ? "map-suggestions" : undefined
                                }
                                aria-describedby={
                                    searchMessage ? "map-search-status" : undefined
                                }
                                className="min-w-0 flex-1 appearance-none border-0 bg-transparent py-3 text-body text-ink outline-none placeholder:text-ink-muted focus-visible:outline-none"
                                onChange={(event) => {
                                    setQuery(event.target.value);
                                    setSelectedPlace(null);
                                    setSuggestionsOpen(true);
                                }}
                                onFocus={() => setSuggestionsOpen(true)}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" &&
                                        showResults &&
                                        search.results.length
                                    ) {
                                        event.preventDefault();
                                        selectPlace(search.results[0]);
                                    }

                                    if (event.key === "Escape") {
                                        setSuggestionsOpen(false);
                                    }
                                }}
                            />

                            {query && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label={strings.map.clearSearch}
                                    className="flex h-touch w-touch shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                >
                                    <X size={20} weight="bold" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        {showResults && (
                            <ul
                                id="map-suggestions"
                                className="absolute inset-x-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-md border border-border bg-surface"
                            >
                                {search.results.map((place, index) => (
                                    <li
                                        key={`${place.position.lon}-${place.position.lat}-${index}`}
                                        className="border-b border-border last:border-b-0"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => selectPlace(place)}
                                            className="min-h-touch w-full px-4 py-3 text-left text-body-sm text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                                        >
                                            {getAddress(place)}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {!online && (
                        <div className="mt-3">
                            <MapMessage status="offline">
                                {strings.map.offline}
                            </MapMessage>
                        </div>
                    )}

                    {searchMessage && online && (
                        <div id="map-search-status" className="mt-3">
                            <MapMessage
                                status={search.status}
                                onRetry={
                                    search.status === "error"
                                        ? search.retry
                                        : undefined
                                }
                            >
                                {searchMessage}
                            </MapMessage>
                        </div>
                    )}

                    {query.trim().length > 0 &&
                        query.trim().length < 3 &&
                        !selectedPlace && (
                            <p className="mt-2 text-caption text-ink-muted">
                                {strings.map.minimumCharacters}
                            </p>
                        )}

                    {online && spotsMessages[spots.status] && (
                        <div className="mt-3">
                            <MapMessage
                                status={spots.status}
                                onRetry={
                                    spots.status === "error"
                                        ? spots.retry
                                        : undefined
                                }
                            >
                                {spotsMessages[spots.status]}
                            </MapMessage>
                        </div>
                    )}
                </div>
            </header>

            <div className="relative min-h-0 flex-1">
                <MapCanvas
                    spots={spots.spots}
                    online={online}
                    selectedPosition={selectedPosition}
                    selectedAddress={
                        selectedPlace ? getAddress(selectedPlace) : ""
                    }
                />
            </div>
        </section>
    );
}