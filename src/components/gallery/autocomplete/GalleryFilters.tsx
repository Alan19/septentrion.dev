import type {InferEntrySchema} from "astro:content";
import {createRef, type Ref, useEffect, useState} from "react";
import _ from "lodash";
import './combobox.css'
import {Rating} from "../../../util/rating.ts";
import {useLocalStorage} from "usehooks-ts";
import {clsx} from "clsx";
import {isDev} from "../../../util/consts.ts";

// We are doing OR within each filter category, and then AND between each filter category
type Filter = {
    name: "artist" | "character" | "tag",
    value: string
} | {
    name: "rating",
    value: Rating
}

// TODO Add options for how flex works (auto vs 1)
// TODO Add waterfall layout
export function GalleryFilters(props: Readonly<{ images: InferEntrySchema<"artworks">[], suppressHydrationWarning?: boolean }>) {
    const [inputText, setInputText] = useState<string>("");
    const [viewMode, setViewMode] = useLocalStorage<"MONTHLY" | "ALL">("view-mode2", "ALL");
    const inputRef: Ref<HTMLInputElement> | undefined = createRef();

    const artists = Array.from(new Set(props.images.map(value => value.artist))).sort((a, b) => a.localeCompare(b));
    const [activeFilter, setActiveFilter] = useState<"artist" | "character" | "tag" | "rating">()
    const [filters, setFilters] = useState<Filter[]>([])
    const artistFilters = filters.filter(value1 => value1.name === "artist").map(value1 => value1.value);
    const filteredArtwork = props.images.filter(value => {
        if (!artistFilters.length) {
            return true;
        } else {
            return artistFilters.includes(value.artist);
        }
    })

    // Reset image settings, and then filter out images and headers using display:none
    function applyImageFilters() {
        props.images.forEach(value => {
            document.getElementById(value.id)?.style.setProperty("display", "inline");
        });
        props.images.forEach(value => {
            if (!filteredArtwork.map(value1 => value1.id).includes(value.id)) {
                document.getElementById(value.id)?.style.setProperty("display", "none");
            }
        })

        if (viewMode === "MONTHLY") {
            document.querySelectorAll(".monthly-gallery-header").forEach(value => (value as HTMLElement).style?.setProperty("display", "block"));
            const monthsWithFilteredArtwork = _.uniq(filteredArtwork.map(value => value.published.substring(0, 7)));
            const allMonths = _.uniq(props.images.map(value => value.published.substring(0, 7)));

            allMonths.filter(value => !monthsWithFilteredArtwork.includes(value)).forEach(value => document.getElementById(value)?.style.setProperty('display', 'none'))
        } else {
            const monthHeaders = document.querySelectorAll('.monthly-gallery-header')
            monthHeaders.forEach(value => (value as HTMLElement).style.setProperty('display', 'none'));
        }
        document.getElementById("gallery")?.style.setProperty("visibility", "visible");
        document.getElementById("gallery")?.classList.add('fade');
    }

    useEffect(() => {
        applyImageFilters();
    }, [filteredArtwork, viewMode])

    // Clear previous filter if nothing is in the combobox
    // TODO Allow partial cancelling
    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.keyCode === 8 && !inputText) {
            if (activeFilter) {
                setActiveFilter(undefined)
            } else {
                setFilters(filters.slice(0, -1))
            }
        }
        // Do a text search on titles
        if (event.keyCode === 13) {
            console.log("Submitting!")
        }
    }

    const filteredArtists = artists.filter(value => value.toLowerCase().includes(inputText.toLowerCase()) && !artistFilters.includes(value));
    return <div className={"fade"}>
        <div className="search-bar round">
            <i className="front">search</i>
            <div className={"search-container"} style={{flex: 1}}>
                {filters.map((value, index) => <button key={`${value.name} ${value.value}`} className="chip" onClick={() => {
                    setFilters(filters.slice(0, index).concat(filters.slice(index + 1)));
                    inputRef.current?.focus();
                }}>
                    <span>{value.name}: {value.value}</span>
                    {value && <i>close</i>}
                </button>)}
                {activeFilter && <button className="chip">
                    <span>{activeFilter}:</span>
                </button>}
                <input ref={inputRef}
                       value={inputText}
                       id={"combobox-input"}
                       onKeyDown={event => handleKeyDown(event)}
                       onChange={event => setInputText(event.target.value)}
                />
            </div>
        </div>
        {<div className={"surface-container-high small-round"} id={"search-results"} style={{marginTop: '.25rem', maxHeight: '12rem', overflowY: 'scroll', display: "none"}}>
            {!activeFilter && !inputText && <>
                <div><small className={"left-padding top-padding bold"}>Filters</small></div>
                <ul className="list">
                    <li>
                        <button className={"transparent max left-align small-padding"} onClick={() => {
                            setActiveFilter("artist")
                            inputRef.current?.focus();
                        }}>
                            <i>palette</i>
                            <div className="max">
                                <h6 className="small">Artwork by a specific artist</h6>
                                <div><b>artist:</b> handle</div>
                            </div>
                        </button>
                    </li>
                </ul>
            </>}
            {(activeFilter === "artist" || inputText) && filteredArtists.length > 0 && <>
                <small className={"left-padding top-padding bold"}>Artists</small>
                <ul className="list">
                    {filteredArtists.map((artist, index) => <li>
                        <button className={"transparent max left-align"} onClick={() => {
                            setFilters(filters.concat({name: "artist", value: artist}))
                            setActiveFilter(undefined)
                            setInputText("")
                            inputRef.current?.focus();
                        }}>
                            <i>palette</i>
                            <div className="max">
                                {artist}
                            </div>
                        </button>
                    </li>)}
                </ul>
            </>}
        </div>}

        <nav id="filters" className="top-margin" style={{display: "flex", gap: "1rem", marginTop: 0}}>
            <div>
                <button>
                    <span>Rating</span>
                    <i>arrow_drop_down</i>
                </button>
                <menu className="small-width">
                    {Object.values(Rating)
                        .filter(value => value !== Rating.Mature || value === Rating.Mature && isDev).map(value =>
                            <li>
                                <a href={value}>{_.capitalize(value)}</a>
                            </li>)}
                </menu>
            </div>
            <div>
                <button>
                    <span>Character</span>
                    <i>arrow_drop_down</i>
                </button>
                <menu className="small-width">
                    {['Alcor', 'Rayan', 'Giove', 'Castor', 'Soma', 'Wilton'].map(value =>
                        <li>
                            <a href={value}>{_.capitalize(value)}</a>
                        </li>)}
                </menu>
            </div>
            <nav className="group connected" style={{flex: 1}}>
                <button className={clsx("left-round small border", (viewMode === "ALL") && "active")} style={{marginLeft: "auto"}} id="non-monthly-switch" onClick={() => setViewMode("ALL")}>
                    <i id="non-monthly-check" style={{display: viewMode === "MONTHLY" ? "none" : "flex"}}>check_small</i>
                    <i>view_comfy</i>
                </button>
                <button className={clsx("right-round small border", (viewMode === "MONTHLY") && "active")} id="monthly-switch" onClick={() => setViewMode("MONTHLY")}>
                    <i id="monthly-check" style={{display: viewMode === "MONTHLY" ? "flex" : "none"}}>check_small</i>
                    <i>calendar_view_month</i>
                </button>
            </nav>
        </nav>
    </div>
}