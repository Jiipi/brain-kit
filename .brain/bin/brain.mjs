#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { main } from "../lib/cli.js";

const brainDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.exitCode = await main(process.argv.slice(2), { brainDir });
