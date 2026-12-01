
import { Server } from "socket.io"
import { setUpAuth } from "./auth.js"
import { races, saveState } from "./state.js"
import { Countdown } from "./countdown.js"
import { setUpFrontDesk } from "./handlers/reception.js"
import { setUpControl } from "./handlers/control.js"
import { setUpLapline } from "./handlers/tracker.js"
import { setUpCountDown} from "./handlers/countdownHandler.js"
import { setUpLeaderBoard } from "./handlers/leaderboard.js"
import { setUpNextRace } from "./handlers/nextrace.js"
import { raceEvents } from "./events.js"

export function setUpSocket(server, config) {
    const io = new Server(server)
    setUpAuth(io, config)

    const countdown = new Countdown({
        io, 
        races, 
        raceEvents, 
        configSpec: config.raceDurationMs, 
        saveState
    })

    countdown.initialize()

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
                setUpLapline(socket, races, io, countdown)
                break

            case "public":
                socket.join("public")
                setUpCountDown(socket, races, io, countdown)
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
