# MaxComply Frontend Code Challenge

## Objective

Using Vue Js, TS/JS, your assignment is to implement a responsive task viewer within a small Vue SPA. There is a heavy emphasis on extensibility and reusability. Where possible, identify where functionality can be broken down and made dynamic/reusable.

## Delivery

- Create a new private repository using a service of your choosing (git/bitbucket/gitlab) (do not fork/branch repo) and provide access for the following users:
  - seamus.ohiggins@iqeq.com
  - sam.cosgrove@iqeq.com

## Brief

The design team have created rough mockups of the new task viewer screen. Your task is to build out the project using the designs inside the `/design` folder as a guide.

## Task

We are providing you with a base Quasar project with pinia, vueI18n, axios, and vitest.

The base files contain boilerplate code from the creation of a fresh Quasar project, with the exception of the addition of a "baseStorePlugin" located here: (maxcomply-frontend-code-challenge/frontend-new/src/stores/baseStorePlugin.pinia.ts) file which will add reusable store functionality to all pinia stores.

You should add/remove/alter Vue components as necessary to complete the task. It's not expected that you use as many Quasar components as possible. Use the most appropriate solution for each problem.

- Extend base pinia plugin to allow for POST requests
- Create task store
- Recreate provided screens using Quasar components (Note: use Vue 'script setup' syntax for development: [https://vuejs.org/api/sfc-script-setup.html](https://vuejs.org/api/sfc-script-setup))
- Provide feedback to user for loading and notifications where necessary

## Expected Behaviour (Rigid Requirements)

These are the most important requirements, please spend the majority of your time ensuring that these are completed.

- On initial load, make a call to the backend using the `GET /tasks` endpoint provided and display the response to the user
- Once the tasks have been loaded automatically trigger the `GET /tasks/:id` call for the first task
- On clicking a task in the task list trigger the `GET /tasks/:id` call to get the selected task
- Form display uses the supplied column sizing for different devices
- Form validation uses supplied field validation
- On submit button click trigger the `POST /tasks/:id` call and submit the form to the API
- When a task has been completed the user is no longer able to modify or resubmit the form
- The user can use the filter/search input provided to filter the list of tasks visible to them

## Extra Notes

Apart from the above rigid requirements, feel free to show us your creative side, adjust what you see fit and show us what you can do.

- The design is not final you may alter the design as you see fit, to facilitate this you can add content to the mock responses from the backend. The only requirement being that it should remain mobile-friendly and responsive.
- Feel free to add to the list of behaviour requirements and add in any library usage that you feel could benefit the flow and design, e.g. animations, user feedback, transitions etc..
- Comments on functionality using JSDoc syntax: https://jsdoc.app/

## Evaluation Criteria

- JavaScript/Vue best practices
- Show your work through commit history
- Demonstrate how to structure components in a small program
- Design and interpretation of mobile view and layout
- Completeness: Have you completed the features?
- Correctness: Does the functionality act in sensible, thought-out ways?
- Creativity: Have you gone above and beyond the requirements?
- Maintainability: Is your code written in a clean, maintainable way?
- Testing: Is your code adequately tested?

## Folder Structure

This project is broken down to 4 separate areas:

- frontend: where the coding challenge should be completed
- backend: serves as a fake server containing JSON files to simulate API interaction
- design: mockups of different forms
- assets: image assets and postman collection to test API

# Setup

## Prerequisites/Required packages

- [node](https://nodejs.org/en/download) (Must be 18 or higher)
- [pnpm](https://pnpm.io/installation)
- [Quasar CLI](https://quasar.dev/start/quasar-cli)

## Backend

### Install the dependencies

```bash
cd backend
pnpm install
```

### Run Backend

```bash
node server
```

## Frontend

### Install the dependencies

```bash
cd frontend
pnpm install
```

### Start the app in development mode (hot-code reloading, error reporting, etc.)

```bash
pnpm dev
```

### Lint the files

```bash
pnpm lint
```

### Run vitest

```bash
pnpm test:unit
```

# Contact

if you encounter any issues or have any questions you can contact:

- Sam: [sam.cosgrove@iqeq.com](mailto:sam.cosgrove@iqeq.com)
- Seamus : [seamus.ohiggins@iqeq.com](mailto:seamus.ohiggins@iqeq.com)
