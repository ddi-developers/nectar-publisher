// Browser replacement for "node:fs", mapped in vite.config.js.
// The vendored lifecycle40 package imports readFile/writeFile for its helpers that load or save
// DDI documents by file path. Those only work in Node and are never called by this app, but the
// static import would otherwise break the browser build.

type Callback = (error: Error) => void

function unavailable(name: string, callback: unknown): void {
    const error = new Error(`fs.${name} is not available in the browser`)
    if (typeof callback === 'function') {
        (callback as Callback)(error)
        return
    }
    throw error
}

export function readFile(...args: unknown[]): void {
    unavailable('readFile', args[args.length - 1])
}

export function writeFile(...args: unknown[]): void {
    unavailable('writeFile', args[args.length - 1])
}

export default { readFile, writeFile }
