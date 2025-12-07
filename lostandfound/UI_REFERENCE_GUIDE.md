# Admin Panel UI Reference Guide

## 🎨 Visual Layout

### Items Reported Table
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ Items Reported                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│ Image │ Item Name │ Location │ Date Reported │ Status  │ Instructions │ Act │
├───────┼───────────┼──────────┼───────────────┼─────────┼──────────────┼─────┤
│ [IMG] │ Backpack  │ Library  │ 11/20/2025   │ [⏬v]  │ [Text input]  │[SAV]│
│       │           │          │               │ Pending │              │     │
├───────┼───────────┼──────────┼───────────────┼─────────┼──────────────┼─────┤
│ [IMG] │ iPhone 13 │ Cafeteria│ 11/22/2025   │ [⏬v]  │ [Text input]  │[SAV]│
│       │           │          │               │ Approved│              │     │
├───────┼───────────┼──────────┼───────────────┼─────────┼──────────────┼─────┤
│       │           │          │               │ Status  │ Instructions │     │
│       │           │          │               │ Options:│ Type where/how      │
│       │           │          │               │ ✓Pending│ to claim the item   │
│       │           │          │               │ ✓Approved           │ [SAV]│
│       │           │          │               │ ✓Declined           │     │
└───────┴───────────┴──────────┴───────────────┴─────────┴──────────────┴─────┘
```

### Items Found Table
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Items Found                                                                  │
├──────────────────────────────────────────────────────────────────────────────┤
│ Image │ Item Name │ Location Found │ Date Found │ Status    │ Instructions │ Act│
├───────┼───────────┼────────────────┼────────────┼───────────┼──────────────┼────┤
│ [IMG] │ Backpack  │ Library - 2F    │ 11/20/2025 │[🟡Unc]   │ Pick up at    │[VIE]│
│       │           │                │            │ Unclaimed │ Office B, 2F  │    │
├───────┼───────────┼────────────────┼────────────┼───────────┼──────────────┼────┤
│ [IMG] │ iPhone 13 │ Cafeteria       │ 11/22/2025 │[🟢Clai]  │ Already claimed│[VIE]│
│       │           │                │            │ Claimed   │ by owner      │    │
└───────┴───────────┴────────────────┴────────────┴───────────┴──────────────┴────┘

Legend:
🟡 Unclaimed - Yellow badge, item waiting to be claimed
🟢 Claimed - Green badge, item already claimed
```

### Users Table
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Users                                                                        │
├──────────────────────────────────────────────────────────────────────────────┤
│ User              │ Email                 │ Role      │ Status  │ Action     │
├───────────────────┼───────────────────────┼───────────┼─────────┼────────────┤
│ [JA] John Admin   │ john.admin@school.edu │ [🔹Admin] │ [🟢Act] │ [EDIT] [×] │
│      Admin        │                       │           │ Active  │            │
├───────────────────┼───────────────────────┼───────────┼─────────┼────────────┤
│ [EJ] Emma Johnson │ emmaj@school.edu      │ [🔵Stud] │ [🟢Act] │ [EDIT] [×] │
│      Student      │                       │ Student   │ Active  │            │
├───────────────────┼───────────────────────┼───────────┼─────────┼────────────┤
│ [JS] John Staff   │ john.staff@school.edu │ [🟢Staff] │ [🟢Act] │ [EDIT] [×] │
│      Staff        │                       │ Faculty   │ Active  │            │
├───────────────────┼───────────────────────┼───────────┼─────────┼────────────┤
│ [MC] Michael Chen │ michael.c@school.edu  │ [🔵Stud] │ [🔴Sus] │ [EDIT] [×] │
│      Student      │                       │ Student   │Suspended│            │
└───────────────────┴───────────────────────┴───────────┴─────────┴────────────┘

Legend:
🔹 Admin/Role badge
🔵 Student - Blue badge
🟢 Faculty - Green badge
🟡 Guest - Yellow badge
🟢 Active - Green status
🔴 Inactive/Suspended - Red status
```

---

## 🎨 Color Scheme Reference

### Status Badges (Items)
```
┌─────────────┬──────────┬─────────────────┐
│ Status      │ Color    │ Visual          │
├─────────────┼──────────┼─────────────────┤
│ Pending     │ Yellow   │ 🟡 Pending      │
│ Approved    │ Green    │ 🟢 Approved     │
│ Declined    │ Red      │ 🔴 Declined     │
└─────────────┴──────────┴─────────────────┘
```

### Claim Status Badges
```
┌──────────────┬──────────┬──────────────────┐
│ Claim Status │ Color    │ Visual           │
├──────────────┼──────────┼──────────────────┤
│ Claimed      │ Green    │ 🟢 Claimed       │
│ Unclaimed    │ Gray     │ ⚪ Unclaimed     │
└──────────────┴──────────┴──────────────────┘
```

### User Role Badges
```
┌──────────┬──────────┬─────────────────┐
│ Role     │ Color    │ Visual          │
├──────────┼──────────┼─────────────────┤
│ Student  │ Blue     │ 🔵 Student      │
│ Faculty  │ Purple   │ 🟣 Faculty      │
│ Guest    │ Gray     │ ⚪ Guest        │
└──────────┴──────────┴─────────────────┘
```

### User Status Badges
```
┌──────────────┬──────────┬────────────────────┐
│ Status       │ Color    │ Visual             │
├──────────────┼──────────┼────────────────────┤
│ Active       │ Green    │ 🟢 Active          │
│ Inactive     │ Red      │ 🔴 Inactive        │
│ Suspended    │ Red      │ 🔴 Suspended       │
└──────────────┴──────────┴────────────────────┘
```

---

## 🖱️ Interactive Elements

### Items Reported - Edit Workflow
```
User sees item → Wants to approve
     │
     ▼
Clicks status dropdown (shows 3 options)
     │
     ├─ Pending ─────┐
     ├─ Approved ────│ (Click to select)
     └─ Declined ────┘
     │
     ▼
Status changed to selection
     │
     ▼
Clicks instruction field (text input)
     │
     ▼
Types instructions
  Example:
  "Pick up at Lost & Found Office
   Building A, 2nd Floor
   Hours: Mon-Fri 9AM-5PM"
     │
     ▼
Clicks SAVE button (blue)
     │
     ▼
Success: "Item updated successfully!"
     │
     ▼
Table reloads with new data
```

### Users - Edit Workflow
```
User clicks EDIT button (orange)
     │
     ▼
JavaScript prompt appears:
  "Enter new name:"
  [Current name pre-filled]
  [OK] [Cancel]
     │
     ├─ User enters new name
     │      │
     │      ▼
     │  Next prompt:
     │    "Enter new email:"
     │    [Current email pre-filled]
     │         │
     │         ├─ User enters email
     │         │      │
     │         │      ▼
     │         │  Final prompt:
     │         │    "Enter new role:"
     │         │    Options: student, faculty, guest
     │         │      │
     │         │      ├─ User enters role
     │         │      │      │
     │         │      │      ▼
     │         │      │   POST /api/users/{id}
     │         │      │      │
     │         │      │      ▼
     │         │      │   Database updated
     │         │      │      │
     │         │      │      ▼
     │         │      │   Success: "User updated!"
     │         │      │      │
     │         │      │      ▼
     │         │      │   Table reloaded
     │         │      │
     │         │      └─ Cancels (nothing happens)
     │         │
     │         └─ Cancels (exit edit)
     │
     └─ Cancels (nothing happens)
```

### Users - Delete Workflow
```
User clicks DELETE button (red)
     │
     ▼
Confirmation dialog appears:
  "Are you sure you want to delete this user?"
  [OK] [Cancel]
     │
     ├─ Clicks OK
     │      │
     │      ▼
     │   DELETE /api/users/{id}
     │      │
     │      ▼
     │   Database: User removed
     │      │
     │      ▼
     │   Success: "User deleted!"
     │      │
     │      ▼
     │   Table reloaded (user gone)
     │
     └─ Clicks Cancel
            │
            ▼
        Nothing happens
        Dialog closes
```

---

## 📱 Responsive Behavior

### Desktop (1200px+)
```
┌──────────────────────────────────────────┐
│ Admin Panel - Full Width                 │
├──────────────────────────────────────────┤
│ All columns visible                      │
│ Tables display fully                     │
│ Optimal viewing experience               │
└──────────────────────────────────────────┘
```

### Tablet (768px - 1199px)
```
┌────────────────────────────────┐
│ Admin Panel - Landscape        │
├────────────────────────────────┤
│ Most columns visible           │
│ May need horizontal scroll     │
│ Still usable                   │
└────────────────────────────────┘
```

### Mobile (< 768px)
```
┌──────────────────┐
│ Admin Panel      │
├──────────────────┤
│ Limited columns  │
│ Vertical scroll  │
│ Use landscape    │
│ mode preferred   │
└──────────────────┘
```

---

## 🎯 Button States

### Normal Buttons
```
┌──────────────┐
│   SAVE       │  Blue (#0066cc) - Clickable
└──────────────┘
```

### Hover State
```
┌──────────────┐
│   SAVE       │  Slightly darker blue - Ready to click
└──────────────┘
```

### Active State
```
┌──────────────┐
│   SAVING...  │  Disabled state during operation
└──────────────┘
```

### Success
```
✓ Success message shown in alert
  Table reloaded with new data
```

---

## 📊 Input Fields

### Status Dropdown
```
┌─────────────────────────┐
│ ▼ Pending               │  Click to open
├─────────────────────────┤
│ Pending                 │
│ Approved                │  
│ Declined                │
└─────────────────────────┘
```

### Instructions Text Input
```
┌──────────────────────────────────────┐
│ Pick up at Office B, 2nd Floor       │  Editable text field
│ Mon-Fri 9AM-5PM                      │
└──────────────────────────────────────┘
```

### Edit Prompts
```
JavaScript Prompt Dialog:

Enter new name:
┌──────────────────────────────┐
│ John Doe                     │  Pre-filled current value
└──────────────────────────────┘
  [OK] [Cancel]
```

---

## 🔔 Feedback Messages

### Success Feedback
```
Alert box shows:
"Item updated successfully!"
or
"User updated successfully!"
or
"User deleted successfully!"
```

### Error Feedback
```
Alert box shows:
"Error: User not found"
or
"Error: Invalid email format"
or
"Error: Unknown error"
```

### Loading Feedback
```
Table shows:
"Loading..."  (during API call)

Then:
[Table populated with data]
```

---

## 🎨 Typography

### Headings
```
Items Reported    - Main section heading (large, bold)
Item Name        - Column header (medium, bold)
```

### Body Text
```
Cell content     - Regular font (readable)
Instructions     - Can be multi-line
```

### Labels
```
Status badges    - Smaller font, color-coded
Role badges      - Smaller font, color-coded
```

---

## 📐 Spacing & Layout

### Table Spacing
```
┌─────────────┬──────────┬──────────┐
│   Col 1     │  Col 2   │  Col 3   │  Content area padding: 8-12px
├─────────────┼──────────┼──────────┤
│ Cell value  │ 48px img │ Text     │  Row height: auto, min 48px
└─────────────┴──────────┴──────────┘
     ↑         ↑          ↑
   8-16px    Thumb     Text
   padding   image     padding
```

### Image Sizing
```
Item thumbnails:
48px × 48px square
Border radius: 8px
Object-fit: cover
```

### Avatar Sizing
```
User avatars:
40px × 40px circle
Initials centered
Font-weight: bold
```

---

## 🔗 Navigation

### Sidebar Buttons
```
┌──────────────────┐
│ Dashboard        │  (Always visible)
├──────────────────┤
│ Items Reported   │  (Click to show table)
├──────────────────┤
│ Items Found      │  (Click to show table)
├──────────────────┤
│ Users            │  (Click to show table)
└──────────────────┘
```

### Active Button Indicator
```
✓ Currently selected button has "active" class
  Typically highlighted differently (color/underline)
```

---

## 📋 Accessibility

### Keyboard Navigation
- Tab through buttons and inputs
- Enter to activate buttons
- Escape to cancel dialogs
- Arrow keys in dropdowns

### Screen Reader Support
- Alt text on images
- Semantic HTML structure
- Clear labels for inputs
- Descriptive button text

### Color Accessibility
- Not reliant on color alone
- Text labels with badges
- High contrast text
- Sufficient button size

---

## 🎬 Animation & Transitions

### Loading State
```
Table: "Loading..." text appears while fetching
Then: Fades to actual data
```

### Button Interactions
```
Click: Immediate response
Loading: Message may change (e.g., "SAVING...")
Success: Alert shown, table reloads
```

### Confirmation Dialogs
```
Delete: Shows browser confirm()
Edit: Shows browser prompt()
Both: Require user confirmation before action
```

---

This UI reference covers all visual elements, interactions, and states for the three admin features.
