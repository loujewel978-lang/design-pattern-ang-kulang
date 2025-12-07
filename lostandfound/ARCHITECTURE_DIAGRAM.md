# System Architecture Overview

## Admin Panel Feature Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ADMIN PANEL (Frontend)                       │
│                      admin.html + admin.js                      │
└──────────────┬──────────────────────────────────────────────────┘
               │
        ┌──────┴───────────────┐
        │                      │
        │                      │
┌───────▼────────┐   ┌────────▼──────────┐   ┌──────────────────┐
│ Items Reported │   │  Items Found      │   │  Users           │
│ Management     │   │  Management       │   │  Management      │
│                │   │                   │   │                  │
│ - Status       │   │ - View Items      │   │ - List Users     │
│ - Instructions │   │ - Show Admin      │   │ - Edit User      │
│ - Save Changes │   │   Instructions    │   │ - Delete User    │
└───────┬────────┘   └────────┬──────────┘   └──────┬───────────┘
        │                     │                     │
        └─────────┬───────────┴─────────────────────┘
                  │
        ┌─────────▼──────────┐
        │  API LAYER         │
        │  (index.php)       │
        └────────┬───────────┘
                 │
    ┌────────────┼────────────────┐
    │            │                 │
┌───▼─────────┐  │  ┌──────────────▼───┐
│   Items API │  │  │  Users API       │
│             │  │  │                  │
│ GET /items  │  │  │ GET    /users    │
│ POST /items │  │  │ GET    /users/{} │
│ POST        │  │  │ POST   /users/{} │
│   /items/{} │  │  │ DELETE /users/{} │
└───┬─────────┘  │  └──────────┬───────┘
    │            │             │
    └────────────┼─────────────┘
                 │
        ┌────────▼───────────┐
        │ CONTROLLER LAYER   │
        │ (PHP Classes)      │
        └────────┬───────────┘
                 │
    ┌────────────┼──────────────┐
    │            │              │
┌───▼─────────────┐  ┌─────────▼──────────┐
│ ItemController  │  │ UserController     │
│                 │  │                    │
│ - index()       │  │ - index()          │
│ - show()        │  │ - show()           │
│ - update()      │  │ - update()         │
│ - store()       │  │ - delete()         │
└───┬─────────────┘  └────────┬───────────┘
    │                        │
    └────────────┬───────────┘
                 │
        ┌────────▼──────────┐
        │  MODEL LAYER      │
        │  (Data Access)    │
        └────────┬──────────┘
                 │
    ┌────────────┼──────────────┐
    │            │              │
┌───▼──────────┐ │ ┌────────────▼────┐
│ Item Model   │ │ │ User Model       │
│              │ │ │                  │
│ - create()   │ │ │ - create()       │
│ - find()     │ │ │ - findById()     │
│ - query()    │ │ │ - findByEmail()  │
└───┬──────────┘ │ └────────┬─────────┘
    │            │         │
    └────────────┼─────────┘
                 │
        ┌────────▼──────────────┐
        │  DATABASE             │
        │  (MySQL)              │
        └───────────────────────┘
                 │
    ┌────────────┼──────────────┐
    │            │              │
┌───▼──────────┐ │ ┌────────────▼────┐
│ items table  │ │ │ users table      │
│              │ │ │                  │
│ id           │ │ │ id               │
│ title        │ │ │ name             │
│ description  │ │ │ email            │
│ category     │ │ │ user_type        │
│ status       │ │ │ status (NEW)     │
│ instructions │ │ │ ...              │
│ (NEW)        │ │ │                  │
│ created_at   │ │ │ created_at       │
│ updated_at   │ │ │ updated_at       │
└──────────────┘ │ └──────────────────┘
                 │
                 └─ [Database Migrations]
```

---

## Data Flow Diagram

### Items Reported - Save Flow

```
User clicks Save button
         │
         ▼
saveReportedItem() called
         │
         ▼
Collect data:
- itemId from data-id
- status from dropdown
- instructions from input
         │
         ▼
POST to /api/items/{itemId}
Body: status, instructions
         │
         ▼
index.php routes to ItemController
         │
         ▼
ItemController::update()
         │
         ├─ Check status/instructions provided
         │
         ├─ Build SQL UPDATE query
         │
         └─ Execute: UPDATE items SET 
               status=?, instructions=? WHERE id=?
         │
         ▼
Database Updated
         │
         ▼
Response: { id, message: "Updated" }
         │
         ▼
Frontend: alert() + loadReported()
         │
         ▼
Table reloaded with new data
```

### Users - Edit Flow

```
User clicks Edit button
         │
         ▼
editUser(userId) called
         │
         ▼
GET /api/users/{userId}
         │
         ▼
UserController::show()
         │
         ▼
User::findById()
         │
         ▼
Database returns user data
         │
         ▼
JavaScript prompt() for:
- New name
- New email
- New role
         │
         ▼
User fills prompts
         │
         ▼
POST /api/users/{userId}
Body: name, email, user_type
         │
         ▼
UserController::update()
         │
         ▼
Build dynamic SQL UPDATE
         │
         ▼
Execute: UPDATE users SET 
         name=?, email=?, user_type=? 
         WHERE id=?
         │
         ▼
Database Updated
         │
         ▼
Response: { id, message: "User updated" }
         │
         ▼
Frontend: alert() + loadUsers()
         │
         ▼
Table reloaded with new data
```

### Users - Delete Flow

```
User clicks Delete button
         │
         ▼
confirm() dialog shows
         │
         ├─ User clicks OK
         │      │
         │      ▼
         │ DELETE /api/users/{userId}
         │      │
         │      ▼
         │ UserController::delete()
         │      │
         │      ▼
         │ User::findById() - verify exists
         │      │
         │      ▼
         │ DELETE FROM users WHERE id=?
         │      │
         │      ▼
         │ Response: { message: "User deleted" }
         │      │
         │      ▼
         │ Frontend: alert() + loadUsers()
         │      │
         │      ▼
         │ User removed from table
         │
         └─ User clicks Cancel
                  │
                  ▼
            Operation cancelled
            No database changes
```

---

## Table Relationships

```
┌──────────────────────────────────┐
│           items                   │
├──────────────────────────────────┤
│ id (PK)                           │
│ title                             │
│ description                       │
│ category                          │
│ faculty_id (FK)                   │
│ status                            │
│ instructions (NEW) ◄─────────────┐│
│ reporter_id (FK)                  ││ Admin sets this
│ created_at                        ││
│ updated_at                        ││
└──────────────────────────────────┘│
                                    │
┌───────────────────────────────────┘
│
│ Used by:
│ - Items Reported: Display & Edit
│ - Items Found: Display
│ - Dashboard: Count & Stats
```

```
┌──────────────────────────────────┐
│           users                   │
├──────────────────────────────────┤
│ id (PK)                           │
│ name                              │
│ email                             │
│ password_hash                     │
│ user_type                         │
│ status (NEW) ◄────────────────────┤ Admin sets this
│ phone                             │
│ role_id (FK)                      │
│ faculty_id (FK)                   │
│ created_at                        │
│ updated_at                        │
└──────────────────────────────────┘
                                    
 Used by:
 - Users Management: Display & Edit
 - Dashboard: Count & Stats
```

---

## Feature Interaction Map

```
┌─────────────────────────────────────────────────────────────┐
│                   Admin Dashboard                           │
└─────────────────────────────────────────────────────────────┘
              │
              ├─── Dashboard Tab ───────────────┐
              │                                 │
              │                            ┌────▼─────┐
              │                            │   Stats   │
              │                            │   Chart   │
              │                            └──────────┘
              │
              ├─── Items Reported Tab ──────────────┐
              │                                     │
              │                    ┌────────────────▼──┐
              │                    │ Status Control    │
              │                    │ Instructions      │
              │                    │ Save Button       │
              │                    └───────┬────────────┘
              │                           │
              │                           └─► Updates items table
              │
              ├─── Items Found Tab ────────────────┐
              │                                    │
              │                    ┌───────────────▼──┐
              │                    │ Display Items    │
              │                    │ Show Status      │
              │                    │ Show Admin       │
              │                    │ Instructions     │
              │                    └──────────────────┘
              │                           │
              │                           └─► Reads from items table
              │
              └─── Users Tab ──────────────────────┐
                                                   │
                               ┌───────────────────▼──┐
                               │ User List            │
                               │ Edit User            │
                               │ Delete User          │
                               │ Manage Roles/Status  │
                               └──────┬────────────────┘
                                      │
                                      └─► Updates users table
```

---

## Technology Stack

```
┌──────────────────┐
│  Frontend        │
├──────────────────┤
│ HTML5            │
│ CSS3             │
│ JavaScript (ES6) │
│ Fetch API        │
└──────────────────┘
         │
         │ (HTTP JSON)
         │
┌────────▼──────────┐
│  Backend         │
├──────────────────┤
│ PHP 7.4+         │
│ REST API         │
│ MVC Pattern      │
└────────┬──────────┘
         │
         │ (SQL)
         │
┌────────▼──────────┐
│  Database        │
├──────────────────┤
│ MySQL 5.7+       │
│ InnoDB Engine    │
│ UTF-8 Encoding   │
└──────────────────┘
```

---

## File Structure

```
lostandfound/
├── public/
│   ├── admin.html .......... Main admin panel
│   ├── admin.js ............ Feature logic
│   ├── index.php ........... Router
│   ├── migrate.php ......... Database migrations
│   └── FEATURES_IMPLEMENTED.html
│
├── src/
│   ├── Controllers/
│   │   ├── ItemController.php ... (MODIFIED)
│   │   └── UserController.php ... (NEW)
│   │
│   └── Models/
│       ├── Item.php (MODIFIED)
│       └── User.php
│
├── migrations/
│   ├── schema.sql
│   └── add_instructions_to_items.sql (NEW)
│
└── Documentation files (NEW)
    ├── ADMIN_FEATURES_GUIDE.md
    ├── QUICK_START_GUIDE.md
    ├── CODE_CHANGES_SUMMARY.md
    └── IMPLEMENTATION_CHECKLIST.md
```

---

## State Management

```
Admin Panel State

┌─────────────────────┐
│  Session            │
│  - user_id          │
│  - user_role        │
│  - is_admin         │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Page State         │
│  - currentTab       │
│  - loadedItems      │
│  - loadedUsers      │
└─────────────────────┘
         │
         │
    ┌────┴────┬────────┬────────┐
    │          │        │        │
    ▼          ▼        ▼        ▼
┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐
│Items │  │Users │  │Stats │  │Claim │
│Table │  │Table │  │Data  │  │Data  │
└──────┘  └──────┘  └──────┘  └──────┘
```

---

## Security Flow

```
Admin Access Request
         │
         ▼
Check Session (existing auth)
         │
         ├─ Valid session
         │      │
         │      ▼
         │  Load Admin Panel
         │      │
         │      ▼
         │  API Request
         │      │
         │      └─ Parameter binding (no SQL injection)
         │      │
         │      ▼
         │  Database operation
         │
         └─ Invalid session
                │
                ▼
            Redirect to login
```

---

## Database Migration Flow

```
First Access to Admin Panel
         │
         ▼
migrate.php executes
         │
         ├─ Check if instructions column exists
         │      │
         │      ├─ No → Create column
         │      │      │
         │      │      └─ ALTER TABLE items...
         │      │
         │      └─ Yes → Skip (already exists)
         │
         ├─ Check if status column exists
         │      │
         │      ├─ No → Create column
         │      │      │
         │      │      └─ ALTER TABLE users...
         │      │
         │      └─ Yes → Skip (already exists)
         │
         ▼
Return success JSON
         │
         ▼
Admin panel loads normally
```

---

This architecture ensures:
✅ Clean separation of concerns (MVC)
✅ Scalable API design
✅ Easy to add new features
✅ Secure data operations
✅ User-friendly interface
✅ Maintainable codebase

