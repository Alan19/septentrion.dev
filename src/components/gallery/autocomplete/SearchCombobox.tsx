import type {InferEntrySchema} from "astro:content";
import {createRef, type Ref, useEffect, useState} from "react";
import _ from "lodash";
import './combobox.css'
import {Rating} from "../../../util/rating.ts";
import {isDev} from "../../../util/consts.ts";

// We are doing OR within each filter category, and then AND between each filter category
type Filter = {
    name: "artist" | "character" | "tag",
    value: string
} | {
    name: "rating",
    value: Rating
}

export function SearchCombobox(props: { images: InferEntrySchema<"artworks">[] }) {
    const [input, setInput] = useState<string>();
    const inputRef: Ref<HTMLInputElement> | undefined = createRef();
    // TODO Handle focus later
    const artists = _.uniq(props.images.map(value => value.artist)).sort((a, b) => a.localeCompare(b));
    const [activeFilter, setActiveFilter] = useState<"artist" | "character" | "tag" | "rating">()
    const [filters, setFilters] = useState<Filter[]>([])
    const artistFilters = filters.filter(value1 => value1.name === "artist").map(value1 => value1.value);
    const filteredArtwork = props.images.filter(value => {
        if (!artistFilters.length) {
            return true;
        }
        else {
            return artistFilters.includes(value.artist);
        }
    })

    useEffect(() => {
        props.images.forEach(value => {
            document.getElementById(value.id)?.style.setProperty("display" , "inline");
        });
        props.images.forEach(value => {
            if (!filteredArtwork.map(value1 => value1.id).includes(value.id)) {
                document.getElementById(value.id)?.style.setProperty("display" , "none");
            }
        })
        if (localStorage.getItem('view-mode') === "MONTHLY") {
            document.querySelectorAll(".monthly-gallery-header").forEach(value => value.style?.setProperty("display", "block"));
            const monthsWithFilteredArtwork = _.uniq(filteredArtwork.map(value => value.published.substring(0, 7)));
            const allMonths = _.uniq(props.images.map(value => value.published.substring(0, 7)));

            allMonths.filter(value => !monthsWithFilteredArtwork.includes(value)).forEach(value => document.getElementById(value)?.style.setProperty('display', 'none'))
        }
    }, [filteredArtwork])

    // Clear previous filter if nothing is in the combobox
    // TODO Allow partial cancelling
    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.keyCode === 8 && !input) {
            if (activeFilter) {
                setActiveFilter(undefined)
            }
            else {
                setFilters(filters.slice(0, -1))
            }
        }
        // Do a text search on titles
        if (event.keyCode === 13) {
            console.log("Submitting!")
        }
    }

    const filteredArtists = artists.filter(value => !input || value.toLowerCase().includes(input.toLowerCase()));
    return <>
        <div className="search-bar" data-ui="#search-results">
            <i className="front">search</i>
            {filters.map(value => <button className="chip">
                <span>{value.name}: {value.value}</span>
                {value && <i>close</i>}
            </button>)}
            {activeFilter && <button className="chip">
                <span>{activeFilter}:</span>
            </button>}
            <input ref={inputRef} value={input} id={"combobox-input"} onKeyDown={event => handleKeyDown(event)} onChange={event => setInput(event.target.value)}/>
        </div>
        <div className={"surface-container-high small-round"} id={"search-results"} style={{marginTop: '.25rem', maxHeight: '12rem', overflowY: 'scroll'}}>
            {!activeFilter && !input && <>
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
            {(activeFilter === "artist" || input) && filteredArtists.length > 0 && <>
                <small className={"left-padding top-padding bold"}>Artists</small>
                <ul className="list">
                    {filteredArtists.map(artist => <li><label className="radio" style={{width: "100%"}}>
                        <input type="radio" name={"artist_radio"} checked={filters.find(filter => filter.name === "artist")?.value === artist} onChange={() => {
                            setFilters(filters.concat({name: "artist", value: artist}))
                            setActiveFilter(undefined)
                            setInput(undefined)
                        }}/>
                        <span>{artist}</span>
                    </label></li>)}
                </ul>
            </>}
        </div>
    </>
}