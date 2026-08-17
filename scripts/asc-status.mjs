#!/usr/bin/env node
/**
 * Print App Store Connect version + review-submission state.
 *
 * Only talks to https://api.appstoreconnect.apple.com
 * Only reads allowlisted env keys from STORE_ROOT/.env and optional DOTENV_PATH.
 * Does not print PEM, JWT, or Authorization headers.
 *
 *   STORE_ROOT=/path/to/store node scripts/asc-status.mjs
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ASC_ORIGIN = "https://api.appstoreconnect.apple.com";
const ALLOWED_KEYS = new Set([
  "APPSTORE_CONNECT_ISSUER_ID",
  "APPSTORE_CONNECT_KEY_ID",
  "APPSTORE_CONNECT_PRIVATE_KEY_B64",
  "APPSTORE_CONNECT_PRIVATE_KEY",
  "APPSTORE_CONNECT_PRIVATE_KEY_PATH",
  "APPSTORE_APP_APPLE_ID",
]);

function loadAllowlistedEnv(file) {
  if (!file || !fs.existsSync(file)) return;
  const st = fs.statSync(file);
  if (!st.isFile()) return;
  const text = fs.readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq < 1) continue;
    const k = t.slice(0, eq).trim();
    if (!ALLOWED_KEYS.has(k)) continue;
    if (process.env[k]) continue;
    let v = t.slice(eq + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    process.env[k] = v;
  }
}

const storeRoot = process.env.STORE_ROOT?.trim();
if (storeRoot) {
  loadAllowlistedEnv(path.join(storeRoot, ".env"));
}
if (process.env.DOTENV_PATH?.trim()) {
  loadAllowlistedEnv(process.env.DOTENV_PATH.trim());
}

function loadPem() {
  const b64 = process.env.APPSTORE_CONNECT_PRIVATE_KEY_B64?.trim();
  if (b64) return Buffer.from(b64, "base64").toString("utf8");
  const pem = process.env.APPSTORE_CONNECT_PRIVATE_KEY?.trim();
  if (pem) return pem.replace(/\\n/g, "\n");
  const p = process.env.APPSTORE_CONNECT_PRIVATE_KEY_PATH?.trim();
  if (!p) throw new Error("Missing App Store Connect private key env");
  const resolved = path.resolve(p);
  if (resolved.includes("..") || !resolved.endsWith(".p8")) {
    throw new Error("APPSTORE_CONNECT_PRIVATE_KEY_PATH must be a .p8 file");
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    throw new Error("APPSTORE_CONNECT_PRIVATE_KEY_PATH is not a file");
  }
  return fs.readFileSync(resolved, "utf8");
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
  if (!pathname.startsWith("/v1/") || pathname.includes("://") || pathname.includes("..")) {
    throw new Error("Refusing non /v1/ App Store Connect path");
  }
  const url = new URL(pathname, ASC_ORIGIN);
  if (url.origin !== ASC_ORIGIN) {
    throw new Error("Refusing non-App Store Connect host");
  }
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${makeToken()}`, Accept: "application/json" },
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`${pathname} → ${res.status}: non-JSON response`);
  }
  if (!res.ok) {
    const err = json.errors?.[0]?.detail || json.errors?.[0]?.title || `HTTP ${res.status}`;
    throw new Error(`${pathname} → ${res.status}: ${String(err).slice(0, 200)}`);
  }
  return json;
}

const appId = process.env.APPSTORE_APP_APPLE_ID?.trim();
if (!appId || !/^\d+$/.test(appId)) throw new Error("APPSTORE_APP_APPLE_ID must be numeric");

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
      "reviewContactSet",
      Boolean(a.contactEmail),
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
