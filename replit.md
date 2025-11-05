# WhatsApp Client Management Dashboard

## Overview

This is a professional WhatsApp client management system that enables businesses to manage customer conversations through a web-based dashboard. The application provides real-time message synchronization, QR code-based authentication, and a messaging interface inspired by modern chat platforms like WhatsApp Web and Telegram.

The system uses the Baileys library to interface with WhatsApp's multi-device protocol, allowing users to connect their WhatsApp account and manage conversations through a clean, responsive web interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, built using Vite for fast development and optimized production builds.

**UI Component System**: Radix UI primitives with shadcn/ui design system, providing accessible and customizable components following the "new-york" style variant. The design system uses CSS variables for theming with support for light and dark modes.

**State Management**: 
- TanStack Query (React Query) for server state management with custom query functions and optimistic updates
- Local React state for UI interactions
- Socket.IO client for real-time bidirectional communication

**Routing**: Wouter for lightweight client-side routing.

**Styling**: Tailwind CSS with custom configuration for consistent spacing, typography, and color system based on HSL color variables for easy theme switching.

**Design Philosophy**: System-based approach following the design guidelines in `design_guidelines.md`, emphasizing:
- Three-column dashboard layout (sidebar, main chat, details panel)
- Instant visual feedback for connection status
- Scannable conversation lists with clear hierarchy
- Responsive design that adapts to desktop and tablet

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js.

**Real-time Communication**: Socket.IO server for WebSocket-based bidirectional communication, handling:
- WhatsApp connection status updates
- QR code delivery for authentication
- Real-time message synchronization
- Active conversation tracking per client

**WhatsApp Integration**: Custom `WhatsAppService` class (EventEmitter-based) that wraps the Baileys library, managing:
- Multi-file authentication state persistence
- Connection lifecycle (connecting, connected, disconnected)
- QR code generation for initial pairing
- Message sending and receiving
- Automatic reconnection handling

**API Design**: RESTful endpoints for:
- Conversation management (listing, fetching)
- Message retrieval and sending
- Connection status queries
- Session management

### Data Storage

**Database**: PostgreSQL via Neon serverless driver with Drizzle ORM for type-safe database operations.

**Schema Design**:
- `users` table for authentication (username, hashed password)
- In-memory storage implementation (`MemStorage`) for development/prototyping with interfaces for:
  - Conversations (contact info, last message, timestamps, unread counts)
  - Messages (content, timestamps, direction, delivery status)
  - User management

**Storage Strategy**: Abstract `IStorage` interface allows switching between in-memory and database implementations without changing business logic.

### Authentication & Authorization

**Session Management**: Planned but not fully implemented in current codebase. Infrastructure includes:
- User schema with username/password fields
- Express session middleware setup (connect-pg-simple for PostgreSQL session store)
- Zod schemas for input validation

**WhatsApp Authentication**: QR code-based pairing using Baileys' multi-file auth state, with credentials persisted to the `auth_info` directory.

### External Dependencies

**WhatsApp Protocol**: 
- `@whiskeysockets/baileys` - Unofficial WhatsApp Web API implementation supporting multi-device protocol
- QRCode library for generating pairing codes

**Database**:
- `@neondatabase/serverless` - PostgreSQL serverless driver
- `drizzle-orm` with `drizzle-kit` for schema management and migrations

**Real-time Communication**:
- `socket.io` (server) and `socket.io-client` for WebSocket communication

**UI Libraries**:
- Radix UI primitives (all `@radix-ui/*` packages) for accessible component foundations
- Tailwind CSS for utility-first styling
- Lucide React for consistent iconography

**Development Tools**:
- Vite with React plugin for fast builds
- TypeScript for type safety
- ESBuild for server bundling in production

**Build Strategy**: 
- Client: Vite builds React app to `dist/public`
- Server: ESBuild bundles Express server to `dist/index.js`
- Development: Vite dev server with HMR middleware integrated into Express