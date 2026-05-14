# multi-agent-activity-log-demo

A small React + TypeScript demo for multi-agent collaboration. The app is intended to record simple `create`, `update`, and `delete` activity entries in browser `localStorage`, show the newest entries first, and keep the service layer easy to integrate and test.

## Install dependencies

```bash
npm install
```

## Start the app

```bash
npm run dev
```

## Run tests

```bash
npm test
```

## Multi-agent division of work

- Agent A: project scaffold and tooling setup
- Agent B: activity log service implementation and service-layer tests
- Agent C: React UI and service integration
- Agent D: project documentation and integration prep
- Parent integrator: merge agent outputs, verify dependencies and scripts, then run app and tests end to end

## Integration notes

- This README reflects the intended structure already present in `src/services`, `src/types`, `src/test`, and the app entry files; verify the final merge keeps imports and ownership aligned.
- The current test setup expects Vitest with a `jsdom` environment. Confirm the final dependency list includes the required dev tooling before running `npm run dev` or `npm test`.
- Browser storage is part of the expected runtime behavior, so final integration should verify both normal `localStorage` usage and the error path when storage access fails.
