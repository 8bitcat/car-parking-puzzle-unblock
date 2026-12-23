// Läser hur många anrop som är kvar den här timmen på den delade ASC-nyckeln (3 600 per timme): node app/tools/asc-kvot.mjs [minst]
// Exitkod 1 om färre än [minst] (standard 1500) är kvar.
import fs from 'node:fs'; import crypto from 'node:crypto';
const KID = '94H7H2CY53', ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', key = fs.readFileSync(`C:/Users/palss/Downloads/AuthKey_${KID}.p8`, 'utf8');
const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), nu = Math.floor(Date.now() / 1000);
const s = `${b({ alg: 'ES256', kid: KID, typ: 'JWT' })}.${b({ iss: ISS, iat: nu - 60, exp: nu + 600, aud: 'appstoreconnect-v1' })}`;
const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps/6850263712?fields[apps]=name', { headers: { Authorization: `Bearer ${s}.${crypto.sign('sha256', Buffer.from(s), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}` } });
const h = r.headers.get('x-rate-limit') || '', kvar = r.status === 429 ? 0 : +(h.match(/user-hour-rem:(\d+)/)?.[1] ?? -1);
console.log(r.status, h, 'kvar:', kvar); process.exit(kvar >= +(process.argv[2] || 1500) ? 0 : 1);
