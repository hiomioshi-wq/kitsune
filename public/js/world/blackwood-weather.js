const readings = [
  { id: "fog", name: "Fog Line", clue: "The west sensor reads two marks below the cloud line.", answer: 3 },
  { id: "bell", name: "Bell Tower", clue: "The tower sensor reads one mark above the fog reading.", answer: 4 },
  { id: "pond", name: "Duck Pond", clue: "The pond sensor matches the bell tower after the early freeze.", answer: 4 },
];
export const WEATHER_ROOM = "bw_weather_station";
export function addWeather(scenes) {
  scenes.greenhouse.doors ||= [];
  scenes.greenhouse.doors.push({ x: 8, y: 0, to: WEATHER_ROOM, tx: 8, ty: 7, label: "Enter the Weather Station" });
  scenes[WEATHER_ROOM] = { name: "Blackwood Weather Station", room: 1, w: 17, h: 9, base: "office", bg: "#101a22", tint: "rgba(91,180,211,.11)", props: [["screen",4,2],["screen",12,2],["desk",8,4],["tank",3,6],["tank",13,6]], npcs: [{id:"bw_weather_forecaster",name:"Forecast Clerk",x:8,y:3,art:"screen",verb:"Ask",weatherForecast:true},{id:"bw_weather_console",name:"Calibration Console",x:8,y:5,art:"desk",verb:"Calibrate",weatherConsole:true}], doors: [{x:8,y:8,to:"greenhouse",tx:8,ty:1,label:"Back to the Greenhouse"}] };
  readings.forEach((reading, index) => { scenes[reading.id === "fog" ? "outside" : reading.id === "bell" ? "belltower" : "pond"].npcs = [...scenes[reading.id === "fog" ? "outside" : reading.id === "bell" ? "belltower" : "pond"].npcs, {id:`bw-sensor-${reading.id}`,name:`${reading.name} sensor`,x:2 + index * 4,y:7,art:"screen",verb:"Read",weatherSensor:index}]; });
}
export function createWeather(state, ctx) {
  const get = () => state.weather || { readings: [], calibrated: false };
  const save = (next) => { state.weather = next; ctx.save(); };
  const interact = (node) => {
    const s = get();
    if (node.weatherSensor != null) { if (!s.readings.includes(node.weatherSensor)) { save({...s,readings:[...s.readings,node.weatherSensor]}); ctx.reward(15); ctx.ping("choice"); } ctx.say(node, readings[node.weatherSensor].clue); return true; }
    if (node.weatherForecast) { ctx.say(node, s.calibrated ? "The forecast is stable through midnight." : "Three sensors disagree. Bring their readings back to the calibration console."); return true; }
    if (!node.weatherConsole) return false;
    if (s.calibrated) { ctx.say(node, "The station is calibrated. The campus forecast is finally legible."); return true; }
    if (s.readings.length < 3) { ctx.say(node, `The console is missing ${3-s.readings.length} sensor readings.`); return true; }
    const buttons = [3,4].map(value => ["Set mark to " + value, () => { if(value !== 4){save({...s,readings:[]});return ctx.say(node,"The needles jump and the station loses the readings. Start again.");} save({...s,calibrated:true});ctx.reward(120);ctx.ping("done");ctx.say(node,"The weather map clears. Fog, frost, and bell air settle into three readable bands."); }]);
    ctx.say(node, "Set the calibration mark from the sensor readings.", buttons); return true;
  };
  return { interact, journal: () => get() };
}
