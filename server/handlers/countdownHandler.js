export function setUpCountDown(socket, races, io, countdown) {
    socket.on('countdown:get-state', () => {
        socket.emit('countdown:update', countdown.getState())
    })
}