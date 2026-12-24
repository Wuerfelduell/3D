// Hands the recorded movements to the figures, in a page. Tests read the file
// themselves, see qa/takes.mjs.
import address from '../data/takes.bin';
import {feedAddress} from './takes.js';
feedAddress(address);
