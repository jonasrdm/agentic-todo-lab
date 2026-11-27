# Spec Delta

## ADDED Requirements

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
