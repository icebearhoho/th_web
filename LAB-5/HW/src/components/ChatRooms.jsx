import { useState } from 'react';
import { useAppDispatch, useAppState } from '../context/AppContext.js';
import { rooms } from '../data/rooms.js';
import '../styles/ChatWorkspace.css';
import { ChatWorkspace } from './ChatWorkspace.jsx';

// Room list as a drawer. Wide: a side column. Narrow (container query at 600px):
// hidden until the "Rooms" button, whose aria-expanded tells assistive tech the state.
export function ChatRooms() {
  const { activeRoom } = useAppState();
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const current = rooms.find((room) => room.id === activeRoom);

  const pickRoom = (id) => {
    dispatch({ type: 'SET_ROOM', payload: id });
    setOpen(false);
  };

  return (
    <div className="chat-workspace-container">
      <div className="chat-layout">
        <button
          type="button"
          className="drawer-toggle"
          aria-expanded={open}
          aria-controls="chat-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          Rooms
        </button>
        <nav id="chat-drawer" className="chat-drawer" aria-label="Chat rooms" data-open={open}>
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              className="chat-room-button"
              aria-current={room.id === activeRoom ? 'true' : undefined}
              onClick={() => pickRoom(room.id)}
            >
              {room.name}
            </button>
          ))}
        </nav>
        <div className="chat-main">
          <h2 className="chat-room-title">{current.name}</h2>
          <ChatWorkspace roomId={activeRoom} />
        </div>
      </div>
    </div>
  );
}
