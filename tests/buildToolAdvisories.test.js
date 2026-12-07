import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// cross-spawn and tar reach the project only through build tools (electron-builder, node-gyp,
// ESLint, cross-env), and those tools still ask for vulnerable ranges, so `overrides` in
// package.json lift them. A dependency refresh that drops an override would bring the
// critical and high `npm audit` findings back without failing anything else, so the
// lockfile is checked here: every copy npm installs must be at or past the fixed version.
const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const { overrides = {} } = read('package.json');
const { packages } = read('package-lock.json');

const FIXED = {
    // Command and argument injection on Windows, 7.0.0 to 7.1.0.
    'cross-spawn': '7.1.2',
    // Symlink escapes and archive-parser bugs, 8.0.1 and earlier.
    tar: '8.1.4',
};

const parse = (version) => version.split(/[-+]/)[0].split('.').map(Number);
const atLeast = (version, minimum) => {
    const [a, b] = [parse(version), parse(minimum)];
    for (let i = 0; i < 3; i += 1) {
        if (a[i] !== b[i]) return a[i] > b[i];
    }
    return true;
};

for (const [name, minimum] of Object.entries(FIXED)) {
    test(`package.json overrides ${name} to ${minimum} or later`, () => {
        assert.equal(overrides[name], `^${minimum}`);
    });

    test(`every ${name} in package-lock.json is ${minimum} or later`, () => {
        const copies = Object.entries(packages).filter(([path]) => path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`));
        assert.ok(copies.length > 0, `${name} is no longer in the lockfile; remove its override and this check`);
        for (const [path, { version }] of copies) {
            assert.ok(atLeast(version, minimum), `${path} is ${version}, below the fixed ${minimum}`);
        }
    });
}
