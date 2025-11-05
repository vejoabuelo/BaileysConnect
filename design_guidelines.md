# Design Guidelines: WhatsApp Client Management Dashboard

## Design Approach
**System-Based Approach** inspired by modern messaging platforms (WhatsApp Web, Telegram, Slack) with focus on clarity, efficiency, and real-time communication flow.

## Core Principles
- Instant visual feedback for connection status and message delivery
- Scannable conversation list with clear hierarchy
- Distraction-free message reading and composition
- Responsive layout that works seamlessly on desktop and tablet

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 3, 4, 6, and 8 consistently (p-2, m-4, gap-6, etc.)

**Primary Layout Structure**:
Three-column dashboard layout:
1. **Sidebar (320px fixed)**: Connection status panel + conversation list
2. **Main Chat (flex-1)**: Active conversation with message thread
3. **Details Panel (280px, collapsible)**: Contact info and conversation metadata

**Mobile Adaptation**: Stack to single view with slide-out navigation for conversations

## Typography Hierarchy

**Font System**: 
- Primary: Inter or System UI font family
- Monospace: For phone numbers and technical data

**Scale**:
- Chat messages: text-sm to text-base (14-16px)
- Contact names: text-base font-medium (16px)
- Timestamps: text-xs (12px)
- Section headers: text-lg font-semibold (18px)
- Page title: text-2xl font-bold (24px)

## Component Library

### Connection Status Banner
Fixed top banner (h-12) displaying:
- WhatsApp connection indicator (dot + status text)
- Connected phone number
- QR code trigger button (when disconnected)
- Logout action

### Conversation List (Sidebar)
Each conversation item (h-20):
- Contact avatar (h-12 w-12 rounded-full)
- Contact name (font-medium)
- Last message preview (text-sm, truncated)
- Timestamp (text-xs)
- Unread count badge (rounded-full, absolute positioning)
- Active conversation highlight with distinct treatment

Search bar at top (h-10) for filtering conversations

### Message Thread (Main Area)
**Header (h-16)**:
- Contact name and phone number
- Online/typing indicators
- Action buttons (search, info, more)

**Message Container**:
- Messages align left (received) and right (sent)
- Each message bubble: max-w-md, rounded-2xl, p-3
- Timestamp below each message (text-xs)
- Message status indicators (sent/delivered/read) for outgoing
- Date separators between conversation days
- Auto-scroll to bottom for new messages

**Composition Area (fixed bottom, h-16)**:
- Text input (flex-1)
- Attachment button
- Send button (disabled state when empty)

### QR Code Modal
Centered modal (max-w-md):
- Large QR code display (w-64 h-64)
- Clear instructions text
- Auto-refresh mechanism
- Close action

### Contact Details Panel
Sections with clear spacing (gap-6):
- Contact avatar and name (centered, h-24 w-24)
- Phone number display
- Conversation start date
- Message statistics
- Quick actions (block, delete conversation)

## Interaction Patterns

**Real-time Updates**:
- New messages slide in with subtle animation
- Typing indicators appear inline
- Connection status changes prominently
- Unread counts update instantly

**Message Composition**:
- Auto-focus on conversation select
- Enter to send, Shift+Enter for new line
- Character counter appears near limit
- Smooth send animation

**Navigation**:
- Click conversation to load
- Keyboard shortcuts for conversation switching
- Smooth transitions between views

## Responsive Behavior

**Desktop (≥1024px)**: Full three-column layout
**Tablet (768-1023px)**: Two columns (hide details panel, show on demand)
**Mobile (<768px)**: Single column, slide-over conversation list

## Visual Density

Comfortable spacing for extended use:
- Message vertical spacing: gap-2
- Conversation list items: gap-1
- Section padding: p-4 to p-6
- Panel padding: p-6

## States & Feedback

**Connection States**:
- Connected: Prominent positive indicator
- Connecting: Loading animation
- Disconnected: Alert banner with QR action
- Error: Clear error message with retry

**Message States**:
- Sending: Opacity reduction + spinner
- Sent: Single checkmark
- Delivered: Double checkmark
- Read: Visual indicator
- Failed: Error icon + retry action

**Empty States**:
- No conversations: Centered guidance with illustration
- No messages in conversation: Welcome message
- No search results: Clear feedback

## Accessibility
- Keyboard navigation throughout
- Screen reader labels for all interactive elements
- Focus indicators on all focusable elements
- ARIA live regions for new messages and status changes
- Sufficient touch targets (min h-10 w-10)