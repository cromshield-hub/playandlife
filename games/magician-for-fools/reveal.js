// Cue both the wrist and the table from the same two beats (seconds).
export const questionAt = .46
export const answersAt = 1.06
export const settledAt = answersAt + .49

export function cardLayout(index, twoRows) {
 if (!index) return {x:.142,z:0,width:.596,depth:.302}
 const columns=twoRows?2:4
 const width=twoRows ? .182 : .13
 const row=Math.floor((index-1)/columns)
 const column=(index-1)%columns
 const z=(column-(columns-1)/2)*(width+.013)
 return {x:twoRows ? -.084-row*.109 : -.102,z,width,depth:twoRows ? .089 : .079}
}
