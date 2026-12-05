// Exposes `virtual:snack-photos`: the list of snack ids that have a photo in
// public/snacks/<id>.png. This lets the game use placeholders for missing
// photos without firing a 404 request for each one. In dev, adding or removing
// a photo reloads the page.
import fs from 'node:fs'
import path from 'node:path'

const VIRTUAL_ID = 'virtual:snack-photos'
const RESOLVED_ID = '\0' + VIRTUAL_ID

export function snackPhotos() {
  let photoDir

  const listIds = () => {
    if (!fs.existsSync(photoDir)) return []
    return fs
      .readdirSync(photoDir)
      .filter((f) => f.toLowerCase().endsWith('.png'))
      .map((f) => f.slice(0, -4))
  }

  return {
    name: 'snack-photos',
    configResolved(config) {
      photoDir = path.join(config.publicDir, 'snacks')
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
    },
    load(id) {
      if (id === RESOLVED_ID) return `export default ${JSON.stringify(listIds())}`
    },
    configureServer(server) {
      server.watcher.add(photoDir)
      const onChange = (file) => {
        if (!file.startsWith(photoDir)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', onChange)
      server.watcher.on('unlink', onChange)
    },
  }
}
