import process from 'node:process'
import crypto from 'node:crypto'

// x * 2**20 => for Xmb
// x * 2**30 => for Xgb

const x = 1;

// usage `node file-generator.js > files/sample.file`
process.stdout.write(crypto.randomBytes(x * 2**30));
