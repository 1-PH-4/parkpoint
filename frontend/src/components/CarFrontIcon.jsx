// Drawn glyph (design.md, Iconography): a car from the front. It takes `fontSize` and `className` like a Fluent icon.
export default function CarFrontIcon({fontSize=20,className=""}){
    return(
        <svg width={fontSize} height={fontSize} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={fontSize>=24?1:1.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={"shrink-0 "+className}>
            <path d="M2 10 4 5A2 2 0 0 1 5.9 3.5H14.1A2 2 0 0 1 16 5L18 10V13.7A.8.8 0 0 1 17.2 14.5H2.8A.8.8 0 0 1 2 13.7ZM2 10H18M3.2 14.5V16A.5.5 0 0 0 3.7 16.5H5.1A.5.5 0 0 0 5.6 16V14.5M14.4 14.5V16A.5.5 0 0 0 14.9 16.5H16.3A.5.5 0 0 0 16.8 16V14.5M3 7.5H1.5M17 7.5H18.5M4.4 12.25H5.7M14.3 12.25H15.6M8.3 12.25H11.7"/>
        </svg>
    )
}
