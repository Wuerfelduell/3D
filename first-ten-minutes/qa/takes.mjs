// The recorded movements for checks that run without a page: import this first.
import fs from 'node:fs';
import {feed} from '../src/takes.js';
feed(fs.readFileSync(new URL('../data/takes.bin',import.meta.url)));
