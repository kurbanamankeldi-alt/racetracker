import express from "express"
import process from "node:process"

import { createServer } from "node:http"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { loadConfig } from "./server/config.js"
import { setUpPages } from "./server/routes/pages.js"
import { setUpSocket } from "./server/socket.js"

const config = loadConfig()

if (!config) {
    console.log("No config is set, cannot start the server")
    process.exit(1)
}

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, 'public')    

const app = express()
app.use(express.static(publicDir))

setUpPages(app, publicDir)

const server = createServer(app)

const io = setUpSocket(server, config);

server.listen(config.port, () => {
    console.log("Server running at http://localhost:" + config.port)
})
