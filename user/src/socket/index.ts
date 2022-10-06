import Event from './Event';
import Socket from './Socket';
import { SocketContext } from './SocketContext';

if (process.browser) {
  if (window) window.ReactSocketIO = { Socket, Event, SocketContext };
}

export { Event, Socket, SocketContext };
