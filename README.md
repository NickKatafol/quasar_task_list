# Frontend Code Challenge


## Contacts

```
Nikolai Borisenko

nick.katafol@gmail.com

```

## Result description

```
see ./Project_Summary.md

```

## Objective

The task is to build out the project using: 

Quasar,

Vue.js, 

TS, 

Pinia, 

Pinia plugin,

vueI18n, 

axios, 

Vitest 

fallow the designs inside the `/design` folder as a guide.



## Expected Behaviour

These are the most important requirements, please spend the majority of your time ensuring that these are completed.

- On initial load, make a call to the backend using the `GET /tasks` endpoint provided and display the response to the user
- Once the tasks have been loaded automatically trigger the `GET /tasks/:id` call for the first task
- On clicking a task in the task list trigger the `GET /tasks/:id` call to get the selected task
- Form display uses the supplied column sizing for different devices
- Form validation uses supplied field validation
- On submit button click trigger the `POST /tasks/:id` call and submit the form to the API
- When a task has been completed the user is no longer able to modify or resubmit the form
- The user can use the filter/search input provided to filter the list of tasks visible to them
- Provide feedback to user for loading and notifications where necessary.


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


