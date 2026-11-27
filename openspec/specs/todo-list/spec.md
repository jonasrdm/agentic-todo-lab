# todo-list Specification

## Purpose

The to-do list lets a single user capture, change, complete and remove tasks in the browser, and keeps them between visits.

## Requirements

### Requirement: Enter edit mode by double-clicking a task
The system SHALL switch a task's row into edit mode when the user double-clicks the task's text. In edit mode a text field SHALL replace the text, hold the task's current text and have focus. At most one task SHALL be in edit mode at a time.

#### Scenario: Double-click opens the editor
- **WHEN** the user double-clicks the text of the task "Buy milk"
- **THEN** that row shows a focused text field containing "Buy milk"

#### Scenario: Opening another task ends the current edit
- **GIVEN** the task "Buy milk" is in edit mode with its text changed to "Buy oat milk"
- **WHEN** the user double-clicks the text of the task "Walk dog"
- **THEN** "Buy milk" is saved as "Buy oat milk" and leaves edit mode
- **AND** "Walk dog" is in edit mode

### Requirement: Save an edit
The system SHALL save the edited text, with surrounding whitespace trimmed, when the user presses Enter or focus leaves the edit field. The task SHALL then leave edit mode, and the change SHALL persist across reloads. Its done state SHALL stay as it was.

#### Scenario: Enter saves trimmed text
- **GIVEN** the task "Buy milk" is in edit mode
- **WHEN** the user changes the text to "  Buy oat milk " and presses Enter
- **THEN** the task reads "Buy oat milk" and is no longer in edit mode

#### Scenario: Leaving the field saves
- **GIVEN** the task "Buy milk" is in edit mode with its text changed to "Buy oat milk"
- **WHEN** focus moves away from the edit field
- **THEN** the task reads "Buy oat milk"

#### Scenario: Edit survives reload
- **GIVEN** the user saved the task "Buy milk" as "Buy oat milk"
- **WHEN** the page is reloaded
- **THEN** the task reads "Buy oat milk"

#### Scenario: Done state is kept
- **GIVEN** a done task "Walk dog"
- **WHEN** the user edits it to "Walk the dog" and saves
- **THEN** the task reads "Walk the dog" and is still done

### Requirement: Cancel an edit with Escape
The system SHALL throw away the edit and keep the task's previous text when the user presses Escape in edit mode.

#### Scenario: Escape keeps the old text
- **GIVEN** the task "Buy milk" is in edit mode with its text changed to "Buy oat milk"
- **WHEN** the user presses Escape
- **THEN** the task reads "Buy milk" and is no longer in edit mode

### Requirement: Blank edit reverts
The system SHALL keep a task's previous text when the user saves an edit whose text is empty or only whitespace. It SHALL NOT delete the task.

#### Scenario: Saving blank text
- **GIVEN** the task "Buy milk" is in edit mode
- **WHEN** the user clears the text, types only spaces, and presses Enter
- **THEN** the task still exists and reads "Buy milk"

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

### Requirement: Status filter
The system SHALL offer a status filter with the options All, Active, Done and Overdue, with exactly one selected. All SHALL show every task, Active the tasks not done, Done the tasks done, and Overdue the tasks that are overdue under the overdue rule. The default SHALL be All.

#### Scenario: Active includes overdue tasks
- **GIVEN** the task "Pay rent", not done and overdue, and the task "Walk dog", done
- **WHEN** the user selects Active
- **THEN** only "Pay rent" is shown

#### Scenario: Overdue shows only late tasks
- **GIVEN** the task "Pay rent", not done and overdue, and the task "Buy milk", not done with no due date
- **WHEN** the user selects Overdue
- **THEN** only "Pay rent" is shown

#### Scenario: Done shows only done tasks
- **GIVEN** the task "Walk dog", done, and the task "Buy milk", not done
- **WHEN** the user selects Done
- **THEN** only "Walk dog" is shown

### Requirement: Priority filter
The system SHALL offer a priority filter with the options any, high, normal and low. Any SHALL show tasks of every priority, and each other option only tasks with that priority. The default SHALL be any.

#### Scenario: High only
- **GIVEN** the task "Call bank" with priority `high` and the task "Buy milk" with priority `normal`
- **WHEN** the user selects high in the priority filter
- **THEN** only "Call bank" is shown

### Requirement: Filters combine
The list SHALL show only the tasks that match both the selected status and the selected priority.

#### Scenario: Overdue and high
- **GIVEN** "Pay rent", overdue with priority `high`; "Call bank", overdue with priority `low`; and "Buy milk", not overdue with priority `high`
- **WHEN** the user selects Overdue and high
- **THEN** only "Pay rent" is shown

### Requirement: Counts on the status tabs
Each status option SHALL show the number of tasks it would show under the currently selected priority, and the counts SHALL update whenever tasks, the priority filter, or overdue states change.

#### Scenario: Counts with any priority
- **GIVEN** 7 tasks: 3 done, and 4 not done of which 1 is overdue
- **WHEN** the priority filter is any
- **THEN** the tabs read All 7, Active 4, Done 3, Overdue 1

#### Scenario: Counts follow the priority filter
- **GIVEN** the same 7 tasks, of which 2 are not done with priority `high`, and none of the high tasks are done or overdue
- **WHEN** the user selects high in the priority filter
- **THEN** the tabs read All 2, Active 2, Done 0, Overdue 0

#### Scenario: Count changes when a task becomes overdue
- **GIVEN** the Overdue tab reads 0 and a task that is not done is due in one minute
- **WHEN** the due time passes while the page is open
- **THEN** within about a minute the Overdue tab reads 1

### Requirement: Footer counts all tasks
The footer SHALL show how many tasks are not done out of the total, counting all tasks whatever the filters.

#### Scenario: Footer ignores filters
- **GIVEN** 7 tasks, 4 of them not done, with the Done tab and high priority selected
- **THEN** the footer reads "4 of 7 remaining"

### Requirement: Filters persist
The selected status and priority SHALL be saved and restored when the page is reloaded. A missing or invalid saved selection SHALL fall back to All and any.

#### Scenario: Reload keeps the filters
- **GIVEN** the user selected Overdue and high
- **WHEN** the page is reloaded
- **THEN** Overdue and high are still selected

#### Scenario: Invalid saved filter
- **GIVEN** the saved filter holds status "later" and priority "urgent"
- **WHEN** the page loads
- **THEN** All and any are selected

### Requirement: Edited task leaves a filter it no longer matches
When a saved edit makes a task stop matching the selected filters, the task SHALL drop out of the visible list, and the tab counts SHALL reflect the change.

#### Scenario: Priority lowered under the high filter
- **GIVEN** the priority filter is high and the task "Call bank" with priority `high` is shown
- **WHEN** the user edits it to priority `low` and saves
- **THEN** "Call bank" is no longer shown

### Requirement: Empty filtered list message
When tasks exist but none match the selected filters, the list SHALL say "No matching tasks.". When no tasks exist, it SHALL say "No tasks yet.".

#### Scenario: Nothing matches
- **GIVEN** tasks exist, but none is overdue
- **WHEN** the user selects Overdue
- **THEN** the list says "No matching tasks."
