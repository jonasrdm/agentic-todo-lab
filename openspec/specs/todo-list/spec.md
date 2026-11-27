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
