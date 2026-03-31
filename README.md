# MAVLink Telemetry Desktop App

A comprehensive desktop application for receiving, displaying, forwarding, and logging MAVLink telemetry data from ArduPilot drones using Mission Planner.

## Features

- **Real-time Telemetry Display**: Live monitoring of drone telemetry data
- **UDP MAVLink Receiver**: Receives MAVLink messages over UDP (port 14550)
- **Data Forwarding**: Automatically forwards telemetry to another endpoint (port 14551)
- **Beautiful Dashboard UI**: Clean, modern interface displaying key flight metrics
- **Session Logging**: All telemetry data is logged to Supabase database
- **Replay Functionality**: Review and replay past flight sessions
- **MAVLink Simulator**: Built-in simulator for testing without a real drone
- **WebSocket Streaming**: Real-time data streaming from server to dashboard

## Telemetry Data Displayed

- **Altitude** (meters)
- **Ground Speed** (m/s)
- **Air Speed** (m/s)
- **GPS Position** (latitude/longitude)
- **Heading** (degrees)
- **Battery Voltage** (V)
- **Battery Percentage** (%)
- **Flight Mode** (STABILIZE, AUTO, GUIDED, etc.)
- **Armed Status**

## Architecture

### Backend (Node.js + TypeScript)

1. **UDP Server** (`server/mavlink-server.ts`)
   - Listens on port 14550 for MAVLink data
   - Parses MAVLink messages using `node-mavlink`
   - Forwards raw data to port 14551
   - Extracts telemetry from specific message types:
     - `GLOBAL_POSITION_INT` - GPS position, altitude, heading
     - `VFR_HUD` - Speed data, altitude
     - `SYS_STATUS` - Battery information
     - `HEARTBEAT` - Flight mode, armed status

2. **WebSocket Server**
   - Broadcasts parsed telemetry to connected clients in real-time
   - Runs on port 8080
   - Automatic reconnection handling

3. **Database Integration**
   - Batches telemetry data for efficient database writes
   - Creates session records for each flight
   - Stores complete telemetry history for replay

### Frontend (React + TypeScript + Vite)

1. **Real-time Dashboard**
   - WebSocket connection to backend server
   - Automatic reconnection on connection loss
   - Live telemetry cards with status indicators
   - GPS position with Google Maps integration
   - Flight status panel with armed/disarmed indicators
   - Battery level visualization with warning states

2. **Session Replay**
   - Load historical flight sessions from database
   - Playback controls (play/pause, skip)
   - Variable playback speed (0.5x, 1x, 2x, 5x)
   - Progress bar and frame counter

### Database (Supabase)

**Tables:**

1. `telemetry_sessions` - Flight session records
   - Session ID, drone ID, start/end timestamps

2. `telemetry_data` - Individual telemetry readings
   - Linked to sessions via foreign key
   - All telemetry metrics with timestamps
   - Raw MAVLink message data (JSONB)

## Setup and Installation

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Supabase account (automatically configured)

### Installation

```bash
npm install
```

### Environment Variables

The project uses Supabase for data persistence. Environment variables are pre-configured in the `.env` file.

## Running the Application

### 1. Start the Dashboard (Frontend)

The dashboard starts automatically and runs on `http://localhost:5173`

### 2. Start the MAVLink Server (Backend)

In a separate terminal:

```bash
npm run server
```

This starts:
- UDP receiver on port 14550
- WebSocket server on port 8080
- Data forwarding to port 14551
- Database logging

### 3. Option A: Use the Simulator (Testing)

In another terminal:

```bash
npm run simulator
```

This simulates a drone flight with:
- Automatic takeoff sequence
- GPS position updates
- Altitude changes
- Speed variations
- Battery discharge simulation

### 3. Option B: Connect Real Drone

Configure Mission Planner to output MAVLink telemetry:
1. Go to Mission Planner settings
2. Set UDP output to `localhost:14550`
3. Start telemetry streaming

## How It Works

### Data Flow

```
Mission Planner/Simulator → UDP (14550) → MAVLink Server
                                              ↓
                                         Parse MAVLink
                                              ↓
                                    ┌─────────┴─────────┐
                                    ↓                   ↓
                              WebSocket (8080)      UDP Forward (14551)
                                    ↓
                              React Dashboard
                                    ↓
                              Supabase Database
```

### MAVLink Parsing

The server listens for specific MAVLink message types:

- **HEARTBEAT**: Flight mode and armed status
- **GLOBAL_POSITION_INT**: GPS coordinates, altitude, heading
- **VFR_HUD**: Airspeed, ground speed
- **SYS_STATUS**: Battery voltage and remaining percentage

### Data Forwarding

All received MAVLink data is automatically forwarded to `localhost:14551`, allowing you to connect additional tools or applications.

### Database Logging

Telemetry data is batched and written to Supabase every 5 seconds for efficiency. Sessions are automatically created when the server starts and closed when it stops.

### Replay Feature

1. Click "Replay Mode" in the dashboard
2. Select a past session from the dropdown
3. Use playback controls to review the flight
4. Adjust playback speed as needed

## Project Structure

```
project/
├── server/
│   ├── mavlink-server.ts      # UDP receiver, WebSocket server, database logging
│   └── mavlink-simulator.ts   # MAVLink data simulator for testing
├── src/
│   ├── components/
│   │   ├── ConnectionStatus.tsx    # WebSocket connection indicator
│   │   ├── FlightStatus.tsx        # Flight mode and armed status
│   │   ├── GPSDisplay.tsx          # GPS coordinates and map link
│   │   ├── SessionReplay.tsx       # Session replay controls
│   │   └── TelemetryCard.tsx       # Reusable telemetry display card
│   ├── hooks/
│   │   └── useTelemetryWebSocket.ts # WebSocket connection hook
│   ├── lib/
│   │   └── supabase.ts             # Supabase client configuration
│   ├── types/
│   │   └── telemetry.ts            # TypeScript type definitions
│   └── App.tsx                     # Main dashboard component
└── supabase/
    └── migrations/                 # Database schema migrations
```

## Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, TypeScript
- **MAVLink**: node-mavlink library
- **WebSocket**: ws library
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

## Troubleshooting

### Dashboard shows "Disconnected"
- Ensure the MAVLink server is running (`npm run server`)
- Check that WebSocket port 8080 is not blocked

### No telemetry data appearing
- Verify simulator is running (`npm run simulator`) OR
- Check Mission Planner is sending data to UDP port 14550
- Look at server console logs for incoming messages

### Database errors
- Verify Supabase connection details in `.env`
- Check database migration was successful

## Future Enhancements

- 3D flight path visualization
- Real-time charts for telemetry trends
- Alert system for critical values
- Export telemetry data to CSV
- Multi-drone support
- Mission planning integration

## License

MIT
