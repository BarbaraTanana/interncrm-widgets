# InternCRM widgets

Custom Mendix pluggable widgets for the InternCRM app (MVP-20…22).

| Folder | Widget | Story |
|---|---|---|
| `skills-radar` | Skills radar | MVP-20 |
| `topic-coverage` | Topic coverage map | MVP-21 |
| `mentor-workload` | Mentor workload | MVP-22 |

## Build

Local builds are blocked on the work laptop by Application Control (native Node modules), so widgets are built by GitHub Actions:

1. Push to `main` (or run **Build widgets** manually in the Actions tab).
2. Open the finished run → **Artifacts** → download `<widget>-mpk`.
3. Unzip and copy the `.mpk` into the Mendix app's `widgets/` folder.
4. In Studio Pro press **F4** (Synchronize app directory). The widget appears in the Toolbox under **InternCRM**.
