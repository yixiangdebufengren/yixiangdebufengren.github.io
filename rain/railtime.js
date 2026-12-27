// Seconds since page start. The distant viaduct uses larger scenery units.
// 0–22 harbour, 22–25 tunnel, 25–41 platform, 41–44 behind the headland.
export function railTime(t){
  const id=Math.floor((t+11)/44),phase=t+11-id*44;
  const harbour=phase<22,station=phase>=25&&phase<41;
  const harbourX=(phase-11)*6.4;
  // Four seconds of uniform braking from 4.25 units/s, four stopped, then reverse the curve.
  const away=Math.max(31-phase,phase-35,0);
  const distance=4.25*(away<4?away*away/8:away-2);
  const stationX=phase<31?-distance:distance;
  const gain=Math.max(0,1-distance/21);
  return {id,harbour,harbourX,station,stationX,near:gain*gain*(3-2*gain),
    stop:phase>=23.5&&phase<42,departing:phase>=35};
}
