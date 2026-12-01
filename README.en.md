# Reflow

[简体中文](README.md) · **English**

A runtime UX iteration tool for independent developers building with AI. Reflow supports Expo / React Native projects with accessible, editable source code and includes a functional sample app called Research Notebook (研究手记).

[Download the Android internal test build](https://github.com/opqxxxpqo/reflow/releases/tag/v0.1.0) · [UX design documentation](docs/UX_DESIGN.md) · [Integration Skill](skills/reflow/SKILL.md) · [Test results](docs/TEST_RESULTS.md)

![Reflow user flow: identify issues during use, reorganize the layout, continue testing, then export and apply the changes to source code](docs/images/user-flow.png)

## How to Use

Reflow lets you adjust the position, size, and visibility of registered components directly within a test app, then export a layout file for applying changes back to the source code. The Research Notebook sample supports creating and pinning conversations, submitting questions, and bookmarking simulated responses. Research mode, usage quotas, attachments, and voice features all use local mock logic.

**Try it on your phone.** Transfer the internal test APK to an ARM64 Android phone and install it. Open Settings (设置) → Organize Layout (整理布局) → Start Editing (开始整理), or long-press Settings. Hold a drag handle and move the component onto another component or a section header, or tap its name to access Move Up, Move Down, and Move to Section. Restore hidden components from the bottom of the editor. Tap Done (完成) to save or Cancel (取消) to discard changes from the current editing session. Undo, redo, and restoring the source-code default order are all available in the editor.

**Bring your changes back to your own project.** Reflow currently provides source modules for Expo SDK 54 / React Native 0.81. Give Codex access to this repository and your target Expo project's source code, specify `skills/reflow/SKILL.md`, and ask it to integrate Reflow into the home screen for self-testing. Tap Export (导出) in the phone's layout editor, share the JSON using the system share sheet, and give the JSON to Codex with the instruction to apply the layout to the source code. Production builds disable editing by default and use the confirmed source-code layout. Drafts from previous test versions remain in their respective namespaces.

## Interaction Rules

Done saves the current draft. Cancel or Android's system Back action restores the layout from before the editing session. Buttons can be used instead of dragging, and hidden components can be restored from the component repository. Editing mode is used for layout preview and adjustment; normal app interactions resume once editing is complete.

![Normal use, layout editing, and the experience after editing, including rules for completing, cancelling, undoing, and restoring changes](docs/images/interaction-guide.png)

## Service Blueprint

The user evaluates the experience and confirms their intended changes. The app provides constrained, reversible adjustments, and the agent reviews and applies the layout within the trusted source code. The blueprint maps six stages of user actions, frontstage touchpoints, backstage processing, support processes, and visible evidence.

![Reflow service blueprint, showing the line of interaction, line of visibility, and line of internal interaction](docs/images/service-blueprint.png)

These diagrams reflect the v0.1 implementation. Local Android builds, core tests, and component tests have been completed. Touch-based dragging, system sharing, and behavior across devices still require testing on physical phones. For research hypotheses, failure handling, and editable Mermaid diagrams, see the [UX design documentation](docs/UX_DESIGN.md).

*The illustrations and linked supporting documents are retained in their original versions.*

## Developer Quick Start (PowerShell)

1. Install Node 24 and run `npm ci`. Local Android builds require JDK 17, SDK 36, NDK 27.1.12297006, and CMake 3.22.1.
2. With a compatible version of Expo Go, run `$env:EXPO_PUBLIC_REFLOW='1'` followed by `npm start`. You can also connect an Android development device and run `npm run android`. See the [build instructions](docs/BUILD.md) for generating a standalone APK.
3. Create a conversation on your phone, adjust the layout, tap Done, and continue testing. Changes persist after reopening the app. Enter the layout editor to export the JSON.
4. Run `npm run apply -- <file-path>` to preview the net changes; append `--write` to apply them. Review the Git diff for the default layout and rebuild. To roll back, reverse only the reviewed layout diff.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run test:ui`. Remove `EXPO_PUBLIC_REFLOW` from the environment before rebuilding the production configuration.

## Source Code and Evidence

| Content | Location |
|---|---|
| Sample app entry point and feature components | App.tsx, src/Notebook.tsx |
| Layout engine, mobile editor, and draft storage | packages/core, packages/react-native |
| Codex Skill that can be copied to a project's .agents/skills/reflow directory | [Skill](skills/reflow/SKILL.md) |
| Applied layout package, previous baseline, and reversible patch | [Exported JSON](artifacts/reflow-layout-home-v1.json), [diff](artifacts/applied.patch) |
| Validation and phone-testing instructions | [Test report](docs/TEST_RESULTS.md) |
| Technology choices, scope, and next steps | [Decisions](docs/DECISIONS.md), [Development log](docs/PROGRESS.md) |
| Demo script and research evidence | [Portfolio evidence](docs/PORTFOLIO_EVIDENCE.md), [Research notes](docs/RESEARCH_NOTES.md) |

The sample layout package was exported against the v1 baseline and has already been applied to this repository. Applying it again will report that the baseline is outdated. To reproduce the original order in the current repository, first run `git apply --reverse --check artifacts/applied.patch`, review the scope, then reverse-apply the patch. App data is stored separately.

The original code is licensed under the MIT License. For dependency versions and notices, see the [third-party dependency list](docs/DEPENDENCIES.md).
