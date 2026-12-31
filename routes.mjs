import fs from 'node:fs';
import { point, venue, selectCircuit, L } from './src/race.js';
fs.mkdirSync('routes', { recursive: true });
for (const [id, name] of [
  ['seto', 'Setouchi-Shimanami'],
  ['falls', 'Victoria-Falls'],
  ['york', 'York-City'],
  ['london', 'London-Night'],
  ['kowloon', 'Kowloon'],
  ['tko', 'Tseung-Kwan-O'],
  ['osaka', 'Osaka-City'],
  ['kyoto', 'Kyoto-Heritage'],
  ['west', 'HK-Island-West'],
  ['sea', 'Tsing-Ma'],
  ['tokyo', 'Tokyo-Bayside'],
  ['hakone', 'Hakone-Hill-Climb'],
]) {
  selectCircuit(id);
  const { origin, scale, center } = venue.data;
  const ll = ([x, z, h]) => [
    +(origin[0] + x / scale[0]).toFixed(7),
    +(origin[1] + z / scale[1]).toFixed(7),
    +h.toFixed(2),
  ];
  const geometry = center.map(ll);
  if (!venue.open) geometry.push(geometry[0]);
  const points = venue.data.sectors.map(([s, label]) => {
    const p = point(s);
    return [label, ll([p.x, p.z, p.y])];
  });
  points[0] = [
    venue.expedition && venue.open
      ? '起點・' + venue.ends[0]
      : venue.hkNew
        ? '起終點・' + points[0][0]
        : venue.open
          ? '起點・箱根湯本'
          : '起終點・台場',
    geometry[0],
  ];
  if (!venue.hkNew) points.pop();
  if (venue.expedition && venue.open) points.push(['終點・' + venue.ends[1], geometry.at(-1)]);
  else if (venue.open) {
    points.find((a) => a[0] === '國道最高點')[1] = geometry.reduce((a, b) => (a[2] >= b[2] ? a : b));
    points.push(['終點・蘆之湖 元箱根港', geometry.at(-1)]);
  }
  const credit =
    '© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright' +
    (venue.expedition
      ? ' · Mapzen Terrain Tiles · 封路遊戲路線'
      : venue.hkNew && !venue.kansai
        ? ' · 地政總署數碼地形模型（經修整） · 封路賽方向有別於日常交通'
        : venue.open || venue.kansai
          ? ' · 国土地理院の標高タイル DEM10B を加工して作成'
          : '');
  const notes = '《高智能方程式Geo》遊戲中心線，彎位和坡度經過調整。僅供遊戲及地圖對照。 ' + credit;
  const line = {
    type: 'Feature',
    properties: {
      name: venue.name,
      description: notes,
      metres: +L.toFixed(2),
      height: 'model metres',
      google_maps: venue.link,
      google_segments: venue.data.links,
    },
    geometry: { type: 'LineString', coordinates: geometry },
  };
  const pins = points.map(([name, coordinates]) => ({
    type: 'Feature',
    properties: { name },
    geometry: { type: 'Point', coordinates },
  }));
  fs.writeFileSync(
    'routes/' + name + '.geojson',
    JSON.stringify({ type: 'FeatureCollection', features: [line, ...pins] }),
  );
  const xz = (c) => c.slice(0, 2).join(',');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
 <name>${venue.name}</name>
 <description>${notes}</description>
 <Style id="line"><LineStyle><color>${venue.open ? 'ff1b8bef' : 'ff0075ff'}</color><width>5</width></LineStyle></Style>
 <Placemark><name>${venue.name}　${(L / 1000).toFixed(2)} km</name><styleUrl>#line</styleUrl>
  <LineString><tessellate>1</tessellate><altitudeMode>clampToGround</altitudeMode>
   <coordinates>${geometry.map(xz).join(' ')}</coordinates>
  </LineString>
 </Placemark>
 ${points.map(([name, p]) => '<Placemark><name>' + name + '</name><Point><coordinates>' + xz(p) + '</coordinates></Point></Placemark>').join('\n ')}
</Document></kml>`;
  fs.writeFileSync('routes/' + name + '.kml', xml);
  console.log(venue.name, geometry.length, L, geometry[0], geometry.at(-1));
}
