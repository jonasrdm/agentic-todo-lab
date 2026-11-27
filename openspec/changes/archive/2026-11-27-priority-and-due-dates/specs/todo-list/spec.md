# Spec Delta

## ADDED Requirements

### Requirement: Every task has a priority
Every task SHALL have a priority of `low`, `normal` or `high`. A newly added task SHALL have priority `normal`.

#### Scenario: New task defaults to normal
- **WHEN** the user adds the task "Buy milk"
- **THEN** the task's priority is `normal`

### Requirement: Set priority in edit mode
Edit mode SHALL include a priority control set to the task's current priority. Saving the edit SHALL store the chosen priority, and cancelling SHALL keep the previous one.

#### Scenario: Change priority
- **GIVEN** the task "Buy milk" with priority `normal` is in edit mode
- **WHEN** the user picks `high` and saves
- **THEN** the task's priority is `high`

#### Scenario: Escape keeps the old priority
- **GIVEN** the task "Buy milk" with priority `normal` is in edit mode
- **WHEN** the user picks `high` and presses Escape
- **THEN** the task's priority is still `normal`

### Requirement: Optional due date with optional time
A task SHALL have either no due date, a due date only, or a due date and time, all in the user's local clock time. New tasks SHALL have no due date.

#### Scenario: New task has no due date
- **WHEN** the user adds the task "Buy milk"
- **THEN** the task has no due date

### Requirement: Set due date in edit mode
Edit mode SHALL include a date control and a clear control. A time control SHALL appear only once a date is set. Saving SHALL store the date, plus the time if one was entered. Clear SHALL remove both, and cancelling SHALL keep the previous due date.

#### Scenario: Set a date only
- **GIVEN** the task "Pay rent" is in edit mode with no due date
- **WHEN** the user picks the date 2026-12-01, leaves the time empty, and saves
- **THEN** the task is due on 2026-12-01 with no time

#### Scenario: Set a date and a time
- **GIVEN** the task "Call bank" is in edit mode
- **WHEN** the user picks the date 2026-12-01 and the time 09:00, and saves
- **THEN** the task is due on 2026-12-01 at 09:00

#### Scenario: Time control waits for a date
- **GIVEN** a task with no due date is in edit mode
- **THEN** no time control is shown
- **WHEN** the user picks a date
- **THEN** a time control is shown

#### Scenario: Clear the due date
- **GIVEN** the task "Call bank" is due on 2026-12-01 at 09:00 and is in edit mode
- **WHEN** the user uses the clear control and saves
- **THEN** the task has no due date

### Requirement: Moving focus within the edit row does not save
Edit mode SHALL save only when focus leaves the whole edit row, or when the user presses Enter. Moving focus between the row's own controls SHALL NOT save or end the edit.

#### Scenario: Tab from text to priority
- **GIVEN** a task is in edit mode
- **WHEN** focus moves from the text field to the priority control
- **THEN** the task is still in edit mode and nothing has been saved

### Requirement: Blank text does not discard other edits
Saving an edit whose text is blank SHALL keep the previous text, as in the existing blank-edit rule, and SHALL still store the priority and due date that were chosen.

#### Scenario: Blank text with a new priority
- **GIVEN** the task "Buy milk" with priority `normal` is in edit mode
- **WHEN** the user clears the text, picks `high`, and saves
- **THEN** the task reads "Buy milk" and its priority is `high`

### Requirement: Overdue rule
A task that is not done SHALL be overdue when it has a due date and time and the current local time is later than it, or when it has a due date only and the current local date is later than that date. A done task SHALL NOT be overdue.

#### Scenario: Timed task past its time
- **GIVEN** a task that is not done, due on 2026-12-01 at 09:00
- **WHEN** the current local time is 2026-12-01 09:01
- **THEN** the task is overdue

#### Scenario: Timed task before its time
- **GIVEN** a task that is not done, due on 2026-12-01 at 09:00
- **WHEN** the current local time is 2026-12-01 08:59
- **THEN** the task is not overdue

#### Scenario: Date-only task on its day
- **GIVEN** a task that is not done, due on 2026-12-01 with no time
- **WHEN** the current local time is 2026-12-01 23:59
- **THEN** the task is not overdue

#### Scenario: Date-only task the next day
- **GIVEN** a task that is not done, due on 2026-12-01 with no time
- **WHEN** the current local time is 2026-12-02 00:00
- **THEN** the task is overdue

#### Scenario: Done task is never overdue
- **GIVEN** a done task due on 2026-11-01
- **WHEN** the current local time is 2026-12-01 12:00
- **THEN** the task is not overdue

### Requirement: Row badges
Each task row SHALL show the task's priority. A row whose task has a due date SHALL also show it, including the time when one is set. The due badge SHALL be visibly highlighted while the task is overdue, and SHALL update as time passes without a reload.

#### Scenario: Date-only badge
- **GIVEN** a task due on 2026-12-01 with no time
- **THEN** its row shows the date without a time, for example "Dec 1"

#### Scenario: Date-and-time badge
- **GIVEN** a task due on 2026-12-01 at 09:00
- **THEN** its row shows the date and time, for example "Dec 1, 09:00"

#### Scenario: Becomes overdue while the page is open
- **GIVEN** the page is open on a task that is not done, due today at 09:00, and it is 08:59
- **WHEN** the local time passes 09:00
- **THEN** within about a minute the due badge shows as overdue, without a reload

### Requirement: Loading older or broken saved data
When the list loads from storage, a task with a missing or invalid priority SHALL get `normal`, and a task with a missing or badly formatted due date SHALL get no due date. Saved entries that are not objects with non-empty text SHALL be dropped.

#### Scenario: Task saved before this change
- **GIVEN** storage holds `[{ "id": 1, "text": "Buy milk", "done": false }]`
- **WHEN** the page loads
- **THEN** the task "Buy milk" is shown with priority `normal` and no due date

#### Scenario: Invalid values
- **GIVEN** storage holds a task with priority `"urgent"` and due `"tomorrow"`
- **WHEN** the page loads
- **THEN** that task has priority `normal` and no due date

#### Scenario: Junk entries
- **GIVEN** storage holds `[1, null, {"text": ""}, {"id": 2, "text": "Walk dog", "done": true}]`
- **WHEN** the page loads
- **THEN** only the task "Walk dog" is shown
