import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { estZip, telechargerConditionnel } from "./download";

const ZIP = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("contenu")]);
const PAGE = "<!DOCTYPE html><title>Site en cours de maintenance</title>";
let serveur: http.Server;
let base = "";
let dossier = "";

before(async () => {
  dossier = fs.mkdtempSync(path.join(os.tmpdir(), "download-"));
  serveur = http.createServer((req, res) => {
    const maintenance = req.url === "/maintenance";
    res.writeHead(200, { etag: maintenance ? '"page"' : '"zip-2"', "content-type": maintenance ? "text/html" : "application/zip" });
    res.end(maintenance ? PAGE : ZIP);
  });
  await new Promise<void>((r) => serveur.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`;
});
after(() => {
  serveur.close();
  fs.rmSync(dossier, { recursive: true, force: true });
});

test("estZip : signature PK seulement", () => {
  assert.equal(estZip(ZIP), true);
  assert.equal(estZip(Buffer.from(PAGE)), false);
  assert.equal(estZip(Buffer.alloc(0)), false);
});

test("page de maintenance servie en 200 : la copie saine et son ETag restent intacts", async () => {
  const dest = path.join(dossier, "a.zip");
  fs.writeFileSync(dest, "ancienne copie");
  fs.writeFileSync(`${dest}.etag`, '"zip-1"');
  assert.equal(await telechargerConditionnel(`${base}/maintenance`, dest), "unchanged");
  assert.equal(fs.readFileSync(dest, "utf8"), "ancienne copie");
  assert.equal(fs.readFileSync(`${dest}.etag`, "utf8"), '"zip-1"');
});

test("page de maintenance sans copie locale : échec, rien n'est écrit", async () => {
  const dest = path.join(dossier, "b.zip");
  assert.equal(await telechargerConditionnel(`${base}/maintenance`, dest), "failed");
  assert.equal(fs.existsSync(dest), false);
});

test("vraie archive : la copie et l'ETag sont remplacés", async () => {
  const dest = path.join(dossier, "a.zip");
  assert.equal(await telechargerConditionnel(`${base}/ok`, dest), "updated");
  assert.deepEqual(fs.readFileSync(dest), ZIP);
  assert.equal(fs.readFileSync(`${dest}.etag`, "utf8"), '"zip-2"');
});
