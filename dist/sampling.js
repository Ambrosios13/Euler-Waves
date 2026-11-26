// Dimensionless phase coordinates ξ=k₀x and τ=ω₀t.
export function highestFrequency(s){return s.decay===0?1:s.ratio**(s.depth-1);}
export function waveSegments(s,cycles=4){return Math.min(32768,Math.max(512,Math.ceil(cycles*highestFrequency(s)*16)));}
export function spatialScale(logFrequency,logReference,fixed){return fixed?10**(logFrequency-logReference):1;}
export function surfaceSettings(s){
 // Mesh step in phase coordinates: 24 scene units / 128 segments × 0.65.
 const limit=2*Math.PI/(16*(24/128)*.65);
 let depth=1;while(depth<s.depth&&s.ratio**depth<=limit)depth++;
 return {...s,depth};
}
export function visualRate(speed,maxFrequency){return Math.min(speed*2,2*Math.PI*20/(16*Math.max(1,maxFrequency)));}
