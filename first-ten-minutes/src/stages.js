// A place is built in pieces, so that a talk or the loading screen goes on
// moving meanwhile. The builder is written as a generator and says 'yield' where
// a pause does no harm. Called as a function it builds everything at once,
// 'steps' hands out the pieces.
export const inStages=make=>Object.assign((...a)=>{const work=make(...a);let r;do r=work.next();while(!r.done);return r.value},{steps:make});
