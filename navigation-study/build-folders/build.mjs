// Build the integrated patient-folder widget from Pixlify's pinned Marketplace module.
import { build } from 'esbuild';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = fileURLToPath(new URL('.', import.meta.url));
const sourceUrl = 'https://framerusercontent.com/modules/JjAOSkkOwNRwAXWEiK0M/IBKgkqW4ygvdfl78K1Qg/GlassFolder.js';
let source = execFileSync('curl',['-fsSL',sourceUrl],{encoding:'utf8'});
function adapt(from,to) {
  if (!source.includes(from)) throw Error('Unexpected Glass Folder source at: ' + from);
  source = source.replace(from,to);
}
// Property controls are Framer editor metadata. Only the live render target is needed here.
adapt('import{addPropertyControls,ControlType,RenderTarget}from"framer";','const RenderTarget={current:()=>"live",canvas:"canvas",export:"export",thumbnail:"thumbnail"};');
source = source.slice(0,source.indexOf('addPropertyControls(GlassFolder,'));
// A patient may have no files. Empty folders must render without Framer's sample images.
adapt('props.items&&props.items.length?props.items:DEF_ITEMS','props.items??DEF_ITEMS');
adapt('(rawItems.length?rawItems:DEF_ITEMS).slice','rawItems.slice');
// The app supplies a real anchor for the entire folder, keyboard focus and history.
adapt('React.useId?React.useId().replace(/:/g,""):"gf"','props.svgId');
adapt('role:"button",tabIndex:0','role:"presentation"');
adapt('onClick:toggle,onKeyDown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle();}},','');
adapt('Math.max(120,Math.min(W*.92,H*1.1)*F.scale)','Math.min(W*.95,H*1.1)*F.scale');
adapt('center / cover no-repeat url','center top / cover no-repeat url');
adapt('Math.max(11,fw*.047)','Math.max(13,fw*.091)');
adapt('Math.max(10,fw*.039)','Math.max(11,fw*.07)');
// Keep the shadow within the mobile rail so it fades before the scroll clip.
adapt('boxShadow:T.shadow','boxShadow:"0 4px 9px -4px rgba(22,39,66,.2)"');
// Spread the closed stack enough to identify the different scans at mobile size.
adapt('let x=d*g.fw*.03,y=0','let x=d*g.fw*.075,y=-g.fh*.09');
// A CSS colour between two background layers must be expressed as a gradient.
adapt('${T.sheen}, ${F.tint}, ${T.front}','${T.sheen}, linear-gradient(${F.tint}, ${F.tint}), ${T.front}');

await build({
  absWorkingDir:here, entryPoints:['family-entry.js'], outfile:process.argv[2] || (existsSync(new URL('../dist/index.html', import.meta.url)) ? '../dist/assets/patient-folders.js' : '../assets/patient-folders.js'),
  bundle:true, minify:true, format:'esm', alias:{'react/jsx-runtime':'preact/jsx-runtime','react':'preact/compat'},
  banner:{js:'/*! Glass Folder by Pixlify, integrated for НаПоправку. https://www.framer.com/marketplace/components/glass-folder/ | Preact MIT */'},
  plugins:[{name:'pixlify',setup(b) {
    b.onResolve({filter:/^pixlify:glass-folder$/},()=>({path:'GlassFolder',namespace:'pixlify'}));
    b.onLoad({filter:/.*/,namespace:'pixlify'},()=>({contents:source,loader:'js',resolveDir:here}));
  }}],
  footer:{js:'/*! '+readFileSync(new URL('./node_modules/preact/LICENSE',import.meta.url),'utf8').replaceAll('*/','')+' */'}
});
