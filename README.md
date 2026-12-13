# Digital Workout Management System

[![CI](https://github.com/matheusmartinez776/workout-management-web/actions/workflows/ci.yml/badge.svg)](https://github.com/matheusmartinez776/workout-management-web/actions/workflows/ci.yml)

A responsive web application reconstructed with AI assistance from the academic Extension Project I report in Systems Analysis and Development at Anhanguera University. The original source code was unavailable.

## Features

- Create and edit workout sheets grouped by workout name.
- Record exercise names, sets, repetitions and load.
- Log completed exercises and retain historical snapshots.
- Store data locally in the browser using localStorage.
- Responsive interface with labeled inputs and validation.

## Run locally

No external dependencies. Serve the directory using Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. Use fictional data only.

For automated logic tests, use Node.js 22+:

```sh
node --test tests/app.test.js
```

Manual browser checks: create an exercise, edit its load, log a completion, reload the page, and confirm persistence. Remove the exercise and verify its history remains. Check the layout on a narrow screen. Tests are provided but have not yet been executed in the publication environment.

## Academic context

The original extension report describes digitizing gym workout sheets using HTML, CSS, JavaScript and localStorage, with user feedback and responsive design. It reports a 75% reduction in paper use over two months. That figure is a reported outcome of the original initiative, not a measured result of this reconstruction.

The exact interface, exercise fields and history workflow are reconstruction decisions. No personal information from the original report is included. This demonstration has no authentication, server database, multi-user synchronization or backup; clearing browser storage removes the records.

## Continuous integration

GitHub Actions runs the project checks on pushes and pull requests. See the linked workflow for actual results. A configured workflow does not imply passing tests.
Saved records are validated before rendering; five logic tests are provided.
