// Runs before the app: from here on every icon and record is drawn in pixels.
import { setSkin } from '../icons.js';
import * as sprites from './sprites.js';

setSkin(sprites);
const logo = document.getElementById('pxLogo');
if (logo) logo.innerHTML = sprites.logo();
