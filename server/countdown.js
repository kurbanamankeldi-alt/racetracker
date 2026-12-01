export class Countdown {
    constructor({ io, races, raceEvents, configSpec, saveState }) {
        this.io = io
        this.races = races
        this.raceEvents = raceEvents
        this.saveState = saveState
        this.initialMinutes = configSpec / 60000
        this.initialSec = 0

        this.countdownInterval = null

        this.registerEvents()
    }

    initialize() {
        const activeRace = this.races.sessions.find(race => race.status === "ongoing")

        if (activeRace) {
            if (this.races.countdown.status !== "running") {
                this.reset("running")
            }

            this.start()
            this.emitUpdate()
        } else {
            this.reset("ready")
        }
    }

    registerEvents() {
        this.raceEvents.on("race:start", () => {
            this.stop()
            this.reset("running")
            this.start()
        })

        this.raceEvents.on("race:finish", () => {
            this.stop()
            this.setStatus("finished")
        })

        this.raceEvents.on("race:end", () => {
            this.stop()
            this.setStatus("ended")
        })
    }

    start() {
        if (this.countdownInterval) return

        this.countdownInterval = setInterval(() => {
            this.tick()
        }, 1000)
    }

    tick() {
        const countdown = this.races.countdown

        if (countdown.min === 0 && countdown.sec === 0) {
            this.stop()
            this.setStatus("finished")

            this.io.emit("countdown:ended")
            this.raceEvents.emit("countdown:expired")

            return
        }

        if (countdown.sec === 0) {
            countdown.min--
            countdown.sec = 59
        } else {
            countdown.sec--
        }

        this.emitUpdate()
    }

    stop() {
        if (!this.countdownInterval) return

        clearInterval(this.countdownInterval)
        this.countdownInterval = null
    }

    reset(status) {
        this.races.countdown = {
            min: this.initialMinutes,
            sec: this.initialSec,
            status
        }

        this.emitUpdate()
    }    

    setStatus(status) {
        this.races.countdown.status = status
        this.emitUpdate()
    }    

    emitUpdate() {
        this.io.emit("countdown:update", this.getState())
        this.saveState()
    }

    getState() {
        return { ...this.races.countdown }
    }    
}