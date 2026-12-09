# close-matches Specification

## Purpose
Shows players the most balanced army matchups — the pairs whose win rate is closest to 50% — as a tab on the home page of the statistics UI.

## Requirements

### Requirement: Close matches tab on the home page
The home page SHALL offer a "Close matches" tab next to "Browse matrix" and "Pool calculator". Selecting it SHALL show the close matches list and the top navigation SHALL show "Close matches" as the current section.

#### Scenario: Switching to the tab
- **WHEN** the user opens the home page and selects the "Close matches" tab
- **THEN** the tab is marked selected, the close matches list is shown, and the nav breadcrumb reads "Close matches"

#### Scenario: Other tabs still work
- **WHEN** the user switches from "Close matches" back to "Browse matrix" or "Pool calculator"
- **THEN** that tab's content is shown as before this change

### Requirement: Each army pair appears once
The list SHALL contain each unordered pair of distinct armies at most once and SHALL never contain a mirror matchup (an army against itself).

#### Scenario: Symmetric data yields one row per pair
- **WHEN** the data holds both "A vs B" and "B vs A" for armies A and B
- **THEN** the list has exactly one row for the A–B pair

#### Scenario: Mirror excluded
- **WHEN** the data holds an entry of an army against itself
- **THEN** no row for that entry is shown

### Requirement: Pairs ranked by closeness to 50%
Rows SHALL be ordered by the absolute difference between the pair's win percentage and 50, smallest first. Ties SHALL be broken by more games first, then by army display order, so the order is deterministic.

#### Scenario: Closest first
- **WHEN** pairs have win rates 50.0%, 49.8% and 52.0%
- **THEN** they are listed in the order 50.0%, 49.8%, 52.0%

#### Scenario: Tie broken by games
- **WHEN** two pairs both deviate 0.3 from 50% and one has 300 games and the other 100
- **THEN** the pair with 300 games is listed first

### Requirement: At most 100 rows
The list SHALL show at most the top 100 pairs after filtering; when fewer pairs qualify it SHALL show all of them.

#### Scenario: More than 100 qualifying pairs
- **WHEN** 325 pairs pass the filter
- **THEN** exactly 100 rows are shown, numbered 1 to 100

#### Scenario: Fewer than 100 qualifying pairs
- **WHEN** only 40 pairs pass the filter
- **THEN** 40 rows are shown

### Requirement: Minimum games filter
The tab SHALL provide a minimum games filter with the options Any, 20, 50 and 100, defaulting to 20. Pairs with fewer games than the selected minimum SHALL be excluded before ranking and capping.

#### Scenario: Default filter hides small samples
- **WHEN** the tab is opened and a pair has 14 games at exactly 50%
- **THEN** that pair is not listed

#### Scenario: Any shows all pairs
- **WHEN** the user selects "Any"
- **THEN** pairs with any number of games are ranked, including the 14-game pair

### Requirement: Row content
Each row SHALL show its rank, both army names in their accent colours with the army at or above 50% listed first, that army's win percentage, the deviation from 50 (formatted as `±X.X`), and the number of games.

#### Scenario: Favoured army first
- **WHEN** army A has 49.8% against army B over 317 games
- **THEN** the row lists B first with 50.2%, deviation `±0.2` and 317 games

### Requirement: Army names open the army matrix
Clicking an army name in a row SHALL open that army's matrix view, the same view reached from "Browse matrix".

#### Scenario: Navigate to army
- **WHEN** the user clicks "Moloch" in a close matches row
- **THEN** the Moloch army matrix view is shown
