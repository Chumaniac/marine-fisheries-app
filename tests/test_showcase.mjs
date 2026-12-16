// Structural checks for the trial page. Run with: node tests/test_showcase.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../showcase/index.html', import.meta.url), 'utf8');
const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const script = html.slice(html.lastIndexOf('<script>'));
const body = html.slice(html.indexOf('<body>'), html.lastIndexOf('<script>'));
const hex = /#[0-9a-fA-F]{3,8}\b/g;

// Colours live in the token blocks only, so the dark appearance cannot miss one.
const tokenBlock = /:root(?::not\(\[data-theme=light\]\)|\[data-theme=dark\])?\{[^}]*\}/g;
const blocks = style.match(tokenBlock);
assert.equal(blocks.length, 3, 'one light and two dark token blocks');
assert.deepEqual(style.replace(tokenBlock, '').match(hex), null, 'literal colour outside the token blocks');
assert.deepEqual(body.match(/(?:fill|stroke|color)="#[0-9a-fA-F]+"/g), null, 'literal colour in the markup');
assert.deepEqual(script.match(hex), null, 'literal colour in the script');

// The system-following block and the chosen-dark block must not drift apart.
const declarations = block => block.slice(block.indexOf('{') + 1, -1);
const [light, systemDark, chosenDark] = blocks.map(declarations);
assert.equal(systemDark, chosenDark, 'the two dark blocks differ');
assert.match(style, /@media screen and \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme=light\]\)/);
assert.match(style, /@media screen\{:root\[data-theme=dark\]/, 'print keeps the light tokens');

// Every colour that changes with the appearance has a dark value; the map ramp is shared on purpose.
const names = text => [...text.matchAll(/(--[\w-]+):([^;}]+)/g)].filter(([, , value]) => /#[0-9a-fA-F]{3,8}/.test(value)).map(([, name]) => name);
const dark = new Set(names(systemDark));
const missing = names(light).filter(name => !dark.has(name) && !name.startsWith('--ramp-'));
assert.deepEqual(missing, [], 'light colour tokens without a dark value');
for (const name of style.replace(tokenBlock, '').match(/var\((--[\w-]+)\)/g)) {
  assert.ok(light.includes(name.slice(4, -1) + ':'), `${name} is used but never defined`);
}

// Every element the script looks up exists exactly once, apart from the two the chart draws itself.
const drawn = new Set(['trend-cursor', 'trend-marker']);
const ids = [...body.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
assert.equal(new Set(ids).size, ids.length, 'duplicate id');
for (const [, id] of script.matchAll(/byId\('([^']+)'\)/g)) {
  assert.ok(drawn.has(id) ? script.includes(`id="${id}"`) : ids.includes(id), `#${id} is looked up but missing`);
}

// Sea areas: six cells, one selected, and a share for each.
const areas = [...body.matchAll(/data-area="([A-F])"[^>]*aria-pressed="(true|false)"/g)];
assert.deepEqual(areas.map(([, name]) => name).sort(), ['A', 'B', 'C', 'D', 'E', 'F']);
assert.equal(areas.filter(([, , pressed]) => pressed === 'true').length, 1);
const shares = Function(`return (${script.match(/const areaShare=(\{[^}]+\})/)[1]})`)();
assert.deepEqual(Object.keys(shares).sort(), ['A', 'B', 'C', 'D', 'E', 'F']);

// Sample data: the scrubber covers exactly the points the chart and table show, and
// the stated point forecast is the last forecast value inside its own range.
const series = Function(`return (${script.match(/const series = (\[[\s\S]*?\n {2}\]);/)[1]})`)();
const scrubber = body.match(/id="inspect"[^>]*min="(\d+)"[^>]*max="(\d+)"/);
for (const item of series) {
  assert.equal(item.history.length + item.forecast.length - 1, Number(scrubber[2]) - Number(scrubber[1]) + 1);
  assert.equal(item.history.at(-1), item.forecast[0], 'forecast starts where history ends');
  assert.equal(item.forecast.at(-1), item.point);
  assert.ok(0 <= item.lower && item.lower <= item.point && item.point <= item.upper);
  assert.ok(Math.max(...item.history, ...item.forecast) + (item.upper - item.point) <= 24, 'range leaves the chart');
  for (const share of Object.values(shares)) assert.ok(share > 0 && share <= 1);
}

// A score equal to the threshold stays automatic. The export uses exactly the visible rows.
const reviewList = Function('return ' + script.match(/function reviewList[\s\S]*?\n  }/)[0])();
const values = [{id:'a',p:.8},{id:'b',p:.79}];
assert.deepEqual(reviewList(values,.8,true).filter(x=>x.visible).map(x=>x.id), ['b']);
assert.ok(reviewList(values,.5,true).every(x=>!x.visible));
assert.ok(reviewList(values,.8,false).every(x=>x.visible));

// The page stays self-contained: no remote script, style, font or image.
assert.deepEqual(html.match(/(?:src|href)="https?:[^"]*"/g), null, 'remote resource');
console.log('showcase checks passed');

const checked = new Set(['b']);
assert.deepEqual(reviewList(values,.9,true,checked).filter(x=>x.visible).map(x=>x.id),['a']);
assert.equal(reviewList(values,.6,false,checked)[1].label,'已复核');

const parseProgress=Function('return '+script.match(/function parseProgress[\s\S]*?\n  }/)[0])();
const saved={threshold:85,ids:['a'],pending:true};
assert.deepEqual(parseProgress(JSON.stringify(saved),values),saved);
for(const raw of ['bad','null','x'.repeat(2049),JSON.stringify({...saved,ids:['foreign']}),JSON.stringify({...saved,threshold:83})])
  assert.equal(parseProgress(raw,values),null);
