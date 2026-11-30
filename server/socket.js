
import { Server } from "socket.io"
import { setUpAuth } from "./auth.js"
import { races } from "./state.js"

import { setUpFrontDesk } from "./handlers/reception.js"
import { setUpControl, initializeRaceControl} from "./handlers/control.js"
import { setUpLapline } from "./handlers/tracker.js"
import { setUpCountDown, initializeCountDown} from "./handlers/countdown.js"
import { setUpLeaderBoard } from "./handlers/leaderboard.js"
import { setUpNextRace } from "./handlers/nextrace.js"

export function setUpSocket(server, config) {
    const io = new Server(server)

    setUpAuth(io, config)

    initializeCountDown(io, config.raceDurationMs)
    initializeRaceControl(races, io)

    io.on("connection", (socket) => {
        console.log(`Client connected: ${socket.data.role}`)

        socket.emit("server:welcome", "Welcome to Racetracker")

        switch (socket.data.role) {
            case "receptionist":
                socket.join(["staff", "public"])
                setUpFrontDesk(socket, races, io)
                break

            case "safety":
                socket.join(["staff", "public"])
                setUpControl(socket, races, io)
                break

            case "observer":
                socket.join(["staff", "public"])
                setUpLapline(socket, races, io)
                break

            case "public":
                socket.join("public")
                setUpCountDown(socket, races, io)
                setUpLeaderBoard(socket, races, io)
                setUpNextRace(socket, races, io)
                break

            default:
                console.warn(`Unknown socket role: ${socket.data.role}`)
                socket.disconnect(true)
        }
    });

    return io
}
