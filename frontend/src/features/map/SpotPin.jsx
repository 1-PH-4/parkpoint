import { useId } from "react";

// The spot pin (design.md, Spot pin; mockup 16a): a white teardrop, an orange disc with a soft shade at the bottom and a white "P".
// 40 x 48px by default, the tip is the bottom centre. The booked pin (mockup 2e) is the same drawing at 50 x 60px.
// Only drawing here: the tap target and the position belong to the caller.
export default function SpotPin({ width = 40, height = 48, shade = true }) {
    // useId gives ":r1:"; colons are not safe inside url(#...).
    const shadeId = "pin-shade-" + useId().replaceAll(":", "");

    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 60 71.5"
            aria-hidden="true"
            className="block overflow-visible text-pin-shade drop-shadow-pin"
        >
            <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.35" stopColor="currentColor" stopOpacity="0" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0.22" />
            </linearGradient>
            <path
                d="M30 0C46.6 0 60 13.4 60 30C60 39 57.7 46.6 50 54.5L36 68.8Q30 74.2 24 68.8L10 54.5C2.3 46.6 0 39 0 30C0 13.4 13.4 0 30 0Z"
                className="fill-fixed-white"
            />
            <circle cx="30" cy="30" r="25" className="fill-accent" />
            {shade && <circle cx="30" cy="30" r="25" fill={"url(#" + shadeId + ")"} />}
            <path
                transform="translate(30 30) scale(1.5) translate(-20 -20)"
                d="M15.75 27V13H20.5a4.5 4.5 0 0 1 0 9H15.75"
                fill="none"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="stroke-on-accent"
            />
        </svg>
    );
}
