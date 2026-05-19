# Project Steps → Calendar Integration

## Overview
Project steps can now be scheduled on your calendar and will automatically appear as daily quests.

---

## How It Works

### Adding Steps to Calendar

1. **Create or Open a Project**
   - Navigate to the Projects tab
   - Create a new project or expand an existing one

2. **Add a Step with a Date**
   - Type your step/task in the input field
   - Choose a date using the date picker
   - Click the Plus button to add

3. **The Step Appears as a Quest**
   - On the selected date, navigate to that day using the calendar
   - Your project step will appear in the quest list
   - Complete it to earn **15 XP** (project subtasks earn 15 XP)

---

## Features

### Visual Indicators

**Scheduled Steps:**
- Show a blue calendar badge with the date
- Display "Will appear as quest" label
- Highlighted with cyan accent colors

**Unscheduled Steps:**
- Show "Not scheduled on calendar" in gray
- Can be added to calendar anytime by clicking "Add"

### Managing Step Dates

**Add Date to Existing Step:**
1. Find the step in your project
2. Click the "Add" button (calendar icon)
3. Choose a date
4. Click "Save"

**Change Date:**
1. Click "Change" button on scheduled step
2. Pick new date
3. Click "Save"

**Remove Date:**
1. Click "Change" button
2. Clear the date field
3. Click "Save"

---

## Quest Rewards

| Task Type | XP Reward | Notes |
|-----------|-----------|-------|
| Regular Quest | 25 XP | Tasks created directly |
| Project Step | 15 XP | Steps from projects |
| Food Log | 10 XP | Nutrition tracking |

---

## Use Cases

### 1. Thesis/Dissertation Planning
```
Project: "Complete Thesis"
Steps with dates:
- Feb 15: Literature review chapter
- Feb 22: Methodology section
- Mar 1: Draft results chapter
- Mar 8: Edit and revise
```

### 2. Work Project Milestones
```
Project: "Product Launch"
Steps with dates:
- Today: Review requirements
- Tomorrow: Design mockups
- Feb 18: Implement features
- Feb 20: Testing phase
```

### 3. Learning Goals
```
Project: "Learn React"
Steps with dates:
- Mon: Components basics
- Tue: State management
- Wed: Hooks deep dive
- Thu: Build mini project
```

### 4. Fitness Program
```
Project: "30-Day Fitness Challenge"
Steps with dates:
- Daily: Morning workout (repeat for 30 days)
- Weekly: Meal prep Sunday
```

---

## Tips

### Spread Work Across Days
Don't overwhelm yourself! Break big projects into small daily steps:
- ❌ "Write entire report" on one day
- ✅ "Outline section 1" today, "Draft section 1" tomorrow

### Use Calendar View
Navigate between dates to see all your scheduled steps and plan your week effectively.

### Flexible Scheduling
Steps don't have to have dates - keep some unscheduled and add dates when you're ready to tackle them.

### Mix Task Types
Your daily quest view shows:
- Regular quests (25 XP)
- Project steps (15 XP) ← These come from your projects!
- Food logs (10 XP)

All in one place for maximum productivity!

---

## Technical Details

### Database
- Steps are stored with `quest_date` field
- `NULL` quest_date = unscheduled
- Specific date = appears on that day's calendar

### Query Performance
- Optimized composite indexes on (user_id, quest_date)
- Fast retrieval of daily quests
- Efficient date-range queries

### Integration
- App.tsx loads both tasks AND project_subtasks for selected date
- Displays them together in unified quest list
- Separate completion handlers for each type

---

## UI/UX Improvements

**Visual Clarity:**
- Helper text explaining calendar integration
- Color-coded badges for scheduled vs unscheduled
- Clear "Will appear as quest" labels
- Intuitive calendar icons and buttons

**User Education:**
- Tip box when adding steps
- Subtitle on Projects tab header
- Visual indicators throughout

**Easy Editing:**
- Click calendar icon to change date
- Clear save/cancel buttons
- Confirmation via visual feedback

---

## Future Enhancements (Ideas)

- [ ] Bulk schedule multiple steps at once
- [ ] Recurring steps (daily/weekly patterns)
- [ ] Drag and drop to reschedule
- [ ] Calendar heatmap showing scheduled work
- [ ] Smart suggestions for spacing out tasks
- [ ] Integration with project start/end dates
- [ ] Notification reminders for scheduled steps

---

*Last Updated: 2026-02-14*
*Feature: Project Calendar Integration*
