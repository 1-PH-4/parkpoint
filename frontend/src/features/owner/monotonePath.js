// SVG path through [x,y] points as a smooth curve that never goes above or below its neighbours
// (a "monotone cubic", Fritsch-Carlson). A plain smooth curve would swing past a peak and show income that is not there.
export function monotonePath(points){
    const n=points.length
    const dx=[]
    const slope=[]
    for(let i=0;i<n-1;i++){
        dx.push(points[i+1][0]-points[i][0])
        slope.push((points[i+1][1]-points[i][1])/dx[i])
    }
    // Tangent at each point: flat at a peak or valley, otherwise the average of the two slopes around it.
    const tangent=[slope[0]]
    for(let i=1;i<n-1;i++) tangent.push(slope[i-1]*slope[i]<=0?0:(slope[i-1]+slope[i])/2)
    tangent.push(slope[n-2])
    // Keep every tangent short enough that a segment cannot overshoot.
    for(let i=0;i<n-1;i++){
        if(slope[i]===0){
            tangent[i]=0
            tangent[i+1]=0
            continue
        }
        const a=tangent[i]/slope[i]
        const b=tangent[i+1]/slope[i]
        const size=a*a+b*b
        if(size>9){
            const k=3/Math.sqrt(size)
            tangent[i]=k*a*slope[i]
            tangent[i+1]=k*b*slope[i]
        }
    }
    let d="M"+points[0][0]+","+points[0][1]
    for(let i=0;i<n-1;i++){
        const h=dx[i]/3
        const [x0,y0]=points[i]
        const [x1,y1]=points[i+1]
        d+=" C"+(x0+h)+","+(y0+tangent[i]*h)+" "+(x1-h)+","+(y1-tangent[i+1]*h)+" "+x1+","+y1
    }
    return d
}
