#!/usr/bin/env node
/**
 * Print App Store Connect version + review-submission state.
 *
 * Env (first file wins per key; later files fill gaps):
 *   STORE_ROOT/.env, STORE_ROOT/../backend/.env, cwd .env
 *   APPSTORE_CONNECT_ISSUER_ID, APPSTORE_CONNECT_KEY_ID,
 *   APPSTORE_CONNECT_PRIVATE_KEY_B64 | _PRIVATE_KEY | _PRIVATE_KEY_PATH,
 *   APPSTORE_APP_APPLE_ID
 *
 * Usage:
 *   STORE_ROOT=/path/to/store node scripts/asc-status.mjs
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ASC = "https://api.appstoreconnect.apple.com";

function loadEnvFile(file) {
  if (!file || !fs.existsSync(file)) return;
  const text = fs.readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq < 1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (process.env[k] == null || process.env[k] === "") process.env[k] = v;
  }
}

const storeRoot = process.env.STORE_ROOT?.trim() || process.cwd();
loadEnvFile(path.join(storeRoot, ".env"));
loadEnvFile(path.join(storeRoot, "../backend/.env"));
loadEnvFile(path.join(process.cwd(), ".env"));

function loadPem() {
  const b64 = process.env.APPSTORE_CONNECT_PRIVATE_KEY_B64?.trim();
  if (b64) return Buffer.from(b64, "base64").toString("utf8");
  const pem = process.env.APPSTORE_CONNECT_PRIVATE_KEY?.trim();
  if (pem) return pem.replace(/\\n/g, "\n");
  const p = process.env.APPSTORE_CONNECT_PRIVATE_KEY_PATH?.trim();
  if (p && fs.existsSync(p)) return fs.readFileSync(p, "utf8");
  throw new Error("Missing App Store Connect private key env");
}

function makeToken() {
  const issuer = process.env.APPSTORE_CONNECT_ISSUER_ID?.trim();
  const keyId = process.env.APPSTORE_CONNECT_KEY_ID?.trim();
  if (!issuer || !keyId) throw new Error("Missing APPSTORE_CONNECT_ISSUER_ID / KEY_ID");
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" })).toString(
    "base64url",
  );
  const payload = Buffer.from(
    JSON.stringify({ iss: issuer, iat: now, exp: now + 19 * 60, aud: "appstoreconnect-v1" }),
  ).toString("base64url");
  const data = `${header}.${payload}`;
  const sig = crypto.sign("sha256", Buffer.from(data), {
    key: crypto.createPrivateKey(loadPem()),
    dsaEncoding: "ieee-p1363",
  });
  return `${data}.${Buffer.from(sig).toString("base64url")}`;
}

async function asc(pathname) {
  const res = await fetch(`${ASC}${pathname}`, {
    headers: { Authorization: `Bearer ${makeToken()}`, Accept: "application/json" },
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`${pathname} → ${res.status}: ${JSON.stringify(json).slice(0, 400)}`);
  }
  return json;
}

const appId = process.env.APPSTORE_APP_APPLE_ID?.trim();
if (!appId) throw new Error("Missing APPSTORE_APP_APPLE_ID");

const versions = await asc(`/v1/apps/${appId}/appStoreVersions?filter[platform]=IOS&limit=5`);
for (const v of versions.data || []) {
  const a = v.attributes || {};
  console.log("version", a.versionString, a.appStoreState, "id=" + v.id);
}
const latest = versions.data?.[0];
if (latest) {
  try {
    const build = await asc(`/v1/appStoreVersions/${latest.id}/build`);
    const b = build.data?.attributes || {};
    console.log("attachedBuild", b.version, b.processingState, "id=" + build.data?.id);
  } catch {
    console.log("attachedBuild none");
  }
  try {
    const review = await asc(`/v1/appStoreVersions/${latest.id}/appStoreReviewDetail`);
    const a = review.data?.attributes || {};
    console.log(
      "reviewContact",
      a.contactEmail,
      "demoRequired=" + a.demoAccountRequired,
      "demoNameSet=" + Boolean(a.demoAccountName),
    );
  } catch {
    console.log("reviewDetail none");
  }
}
const subs = await asc(`/v1/apps/${appId}/reviewSubmissions?filter[platform]=IOS&limit=5`);
for (const s of subs.data || []) {
  const a = s.attributes || {};
  console.log("reviewSubmission", a.state, a.submittedDate, "id=" + s.id);
}
