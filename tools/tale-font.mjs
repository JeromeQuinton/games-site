// The file name that a story's Google font link is kept under in fonts/tales/.
import { createHash } from 'node:crypto';
export const taleFont = url => createHash('sha256').update(url).digest('hex').slice(0, 10) + '.css';
