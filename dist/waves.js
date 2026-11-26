export const C=299792458;
export function components(x,t,s){return Array.from({length:s.depth},(_,n)=>{const amplitude=s.amplitude*s.decay**n,frequency=s.ratio**n,theta=frequency*(x-t)+s.phase+n*s.twist;return {re:amplitude*Math.cos(theta),im:amplitude*Math.sin(theta),amplitude,frequency,theta};});}
export function interference(x,z,t,s){const [re,im]=sample(z,t,s);return (sample(x,t,s)[0]+re*Math.cos(s.twist)-im*Math.sin(s.twist))/2;}
export function sample(x,t,s){let re=0,im=0,a=s.amplitude,q=1;for(let n=0;n<s.depth;n++){const theta=q*(x-t)+s.phase+n*s.twist;re+=a*Math.cos(theta);im+=a*Math.sin(theta);a*=s.decay;q*=s.ratio;}return [re,im];}
export function fields(x,t,s){const [re,im]=sample(x,t,s);const ey=re,ez=s.polarization==='linear'?0:im*(s.polarization==='elliptic'?.45:1);return {ey,ez,by:-ez,bz:ey};}
