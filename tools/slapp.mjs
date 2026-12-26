// Släpp en ny spelversion till iPhone-appen som självuppdatering (inget nytt App Store-bygge):
//   node tools/slapp.mjs 1.0.1 "Vad som är nytt"
// Stannar om en version ligger hos App Review, om grenen inte är master eller om något är ocommittat.
// 1. VERSION i js/config.js.  2. app/paket.mjs bygger app/www och packar app-paket/parkering-<version>.zip.
// 3. version.json {version, title, zip, sha256}, som appen (js/appupdate.js) läser.  4. commit, tagg, push → GitHub Pages.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), APPID = '6850263712';
const [V, title = ''] = process.argv.slice(2);
const stopp = (t) => { console.error('STOPP: ' + t); process.exit(1); };
if (!/^\d+\.\d+\.\d+$/.test(V || '')) stopp('använd: node tools/slapp.mjs 1.0.1 "Vad som är nytt"');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
const cfgF = path.join(ROOT, 'js', 'config.js'), cfg = fs.readFileSync(cfgF, 'utf8'), nu = cfg.match(/VERSION = '([^']+)'/)[1];
const tal = (v) => v.split('.').reduce((s, n) => s * 1000 + Number(n), 0);
if (tal(V) <= tal(nu)) stopp(`${V} är inte nyare än ${nu}`);
if (git('branch', '--show-current') !== 'master') stopp('grenen är inte master');
if (git('status', '--porcelain', '--untracked-files=no')) stopp('det finns ändringar som inte är committade');
const { call } = await import('file:///D:/GamesProjects/appstore-oversikt/asc.mjs');
const lagen = (await call('GET', `/v1/apps/${APPID}/appStoreVersions?limit=5&fields[appStoreVersions]=versionString,appVersionState`)).data.map((x) => x.attributes.appVersionState);
if (lagen.some((s) => /^(WAITING_FOR_REVIEW|IN_REVIEW|PENDING_APPLE_RELEASE|PROCESSING_FOR_DISTRIBUTION)$/.test(s))) stopp('en version ligger hos App Review, släpp när den är godkänd');
if (!lagen.includes('READY_FOR_DISTRIBUTION')) stopp('ingen version är ute i App Store');
fs.writeFileSync(cfgF, cfg.replace(/VERSION = '[^']*'/, `VERSION = '${V}'`));
const ut = execFileSync(process.execPath, [path.join(ROOT, 'app', 'paket.mjs')], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
process.stdout.write(ut);
const { zip, sha256 } = JSON.parse(ut.trim().split('\n').pop());
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version: V, title, zip, sha256 }, null, 2) + '\n');
git('add', '-A', 'js', 'app-paket', 'version.json');
git('commit', '-q', '-m', `chore(release): ${V}${title ? ' – ' + title : ''}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`);
git('tag', `v${V}`);
execFileSync('bash', ['tools/push.sh', 'origin', 'HEAD', `v${V}`], { cwd: ROOT, stdio: 'inherit' });
console.log(`✓ ${V} släppt: Pages om ~1 min, appen hämtar det och byter vid nästa start`);
