// Case 4 in the picture: new places, things to see up close, and who appears when.
// builders: place id -> function(material) that returns a world.
// views: close-ups, endings: pictures of the endings, gates: before and after a fight,
// all as [[eye], [target], field of view]. poses: people who don't stand.
export const builders={},views={},endings={},gates={},poses={};
// Once per place, after its people stand: more figures, things of this case.
export function setup(stage,id,world){}
// Returns (state, vision, time, dt, reading) => {} for a place, or nothing.
export function traces(id,world,material){}
// Who is where right now, after every change of the story. keep: whoever is talking.
export function cast(stage,state,keep){}
// Every frame, before drawing.
export function frame(stage,dt,time,state,mode,focus,vision){}
