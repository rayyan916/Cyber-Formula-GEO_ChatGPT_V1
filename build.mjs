import fs from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { build } from 'esbuild';
const read = (p) => fs.readFileSync(p, 'utf8'),
  url = (p, m) => 'data:' + m + ';base64,' + fs.readFileSync('src/' + p).toString('base64');
const frames = fs
  .readdirSync('src/frames')
  .filter((s) => s.endsWith('.webp'))
  .sort();

// Split the baked showroom and chase artwork from the Pages entry so that
// either file can be uploaded from a browser. The second build inlines both.
const media =
  'globalThis.GEO_VIEWS=' +
  JSON.stringify(
    Object.fromEntries(
      frames
        .filter((s) => !/^[cr]12/.test(s))
        .map((s) => [s.split('.')[0], url('frames/' + s, 'image/webp')]),
    ),
  ) +
  ';';
const mediaName = 'car-views-v17.js';
fs.writeFileSync(mediaName, media);
fs.writeFileSync('src/frames.js', 'export default globalThis.GEO_VIEWS;\n');
const raw = read('src/app.js');
const js = (
  await build({
    stdin: { contents: raw, resolveDir: 'src', sourcefile: 'app.js' },
    plugins: [
      {
        name: 'route-data',
        setup(plugin) {
          plugin.onLoad({ filter: /race\.js$/ }, ({ path }) => {
            const contents = read(path).replace(
              /import (\w+) from '(\.\/data\/.*?\.json)' with \{ type: 'json' \};/g,
              (_, key, file) => {
                const data = deflateSync(fs.readFileSync(resolve(dirname(path), file)), {
                  level: 9,
                }).toString('base64');
                return 'const ' + key + '=unpack("' + data + '");';
              },
            );
            return {
              contents:
                'import {unzlibSync,strFromU8} from "three/examples/jsm/libs/fflate.module.js";function unpack(s){return JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))))}\n' +
                contents,
              loader: 'js',
              resolveDir: dirname(path),
            };
          });
        },
      },
    ],
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'inline',
    target: 'es2021',
    loader: {
      '.ttf': 'dataurl',
      '.otf': 'dataurl',
      '.woff2': 'dataurl',
      '.webp': 'dataurl',
      '.gz': 'dataurl',
    },
  })
).outputFiles[0].text;
let css = read('src/style.css'),
  fonts = [];
for (let [k, p, m] of [
  ['HAN', 'fonts/hk.woff2', 'font/woff2'],
  ['PHX', 'fonts/phoenix.woff', 'font/woff'],
  ['BAR', 'fonts/barlow.ttf', 'font/ttf'],
  ['BODYFONT', 'fonts/body.ttf', 'font/ttf'],
  ['RACE', 'vehicle/fonts/display.woff2', 'font/woff2'],
  ['COVER', 'cover.webp', 'image/webp'],
]) {
  if (k === 'COVER') css = css.replace('url(' + k + ')', () => 'url("' + url(p, m) + '")');
  else
    fonts.push([
      { HAN: 'Han', PHX: 'PhoenixHan', BAR: 'Dash', RACE: 'Race', BODYFONT: 'Barlow' }[k],
      url(p, m).split(',')[1],
    ]);
}
const lic = fs
  .readdirSync('src/licenses')
  .sort()
  .map((s) => read('src/licenses/' + s))
  .join('\n\n');
const fontScript =
  '<script>for(const [name,encoded] of ' +
  JSON.stringify(fonts) +
  '){try{document.fonts.add(new FontFace(name,Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),{weight:"100 1000"}))}catch(e){console.warn(e)}}</script>';
// The v1.7/v1.8 shared file can stay in place when upgrading.
const sunViews = Object.fromEntries(
  frames
    .filter((s) => /^[cr]12/.test(s))
    .map((s) => [s.split('.')[0], url('frames/' + s, 'image/webp')]),
);
const output = read('src/shell.html')
  .replace(
    '<!--APP_META-->',
    () =>
      '<!--APP_META--><script>if(globalThis.GEO_VIEWS)Object.assign(globalThis.GEO_VIEWS,' +
      JSON.stringify(sunViews) +
      ')</script>',
  )
  .replace('<style>', () => fontScript + '<style>')
  .replace('/*STYLE*/', () => css)
  .replace('/*GAME*/', () => js.replace(/<\/script/gi, '<\\/script'))
  .replace('</head>', () => '<script id="licences" type="text/plain">' + lic + '</script></head>');
// A normal manifest and PNGs go next to the GitHub Pages entry point.
// The portable version also works if renamed or hosted on its own.
const manifest = JSON.parse(read('manifest.webmanifest'));
const icon = 'data:image/png;base64,' + fs.readFileSync('apple-touch-icon.png').toString('base64');
const siteMeta =
  '<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">\n<link rel="manifest" href="./manifest.webmanifest">';
const portableMeta =
  '<link rel="apple-touch-icon" sizes="180x180" href="' +
  icon +
  '">' +
  '<script>(()=>{if(!/^https?:$/.test(location.protocol))return;const m=' +
  JSON.stringify({ ...manifest, icons: [] }) +
  ';m.icons=[{src:document.querySelector(\'link[rel="apple-touch-icon"]\').href,sizes:"180x180",type:"image/png"}];' +
  'm.start_url=m.id=location.origin+location.pathname;m.scope=new URL("./",location.href).href;' +
  'const link=document.createElement("link");link.rel="manifest";link.href="data:application/manifest+json;charset=utf-8,"+encodeURIComponent(JSON.stringify(m));document.head.appendChild(link)})();</script>';
fs.writeFileSync(
  'index.html',
  output.replace(
    '<!--APP_META-->',
    () =>
      siteMeta +
      '<script src="./' +
      mediaName +
      '" onerror="document.addEventListener(&quot;DOMContentLoaded&quot;,()=>{document.body.textContent=&quot;缺少車房圖檔。請將 car-views-v17.js 與 index.html 放在同一目錄，再重新載入。&quot;})"></script>',
  ),
);
fs.writeFileSync(
  'Formula-Geo-World10.html',
  output.replace('<!--APP_META-->', () => portableMeta + '<script>' + media + '</script>'),
);
for (const filename of ['index.html', mediaName, 'Formula-Geo-World10.html']) {
  const bytes = fs.statSync(filename).size;
  if (!filename.startsWith('Formula') && bytes >= 25000000)
    throw Error('Split the asset file before publishing ' + filename);
  console.log(filename, (bytes / 1048576).toFixed(2), 'MiB');
}
