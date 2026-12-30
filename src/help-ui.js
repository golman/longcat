import { helpGroups } from './dom.js';
import { helpHTML } from './help.js';

export function renderHelp() {
  if (helpGroups) helpGroups.innerHTML = helpHTML();
}
