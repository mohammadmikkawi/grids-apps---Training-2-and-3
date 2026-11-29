# TaskFlow – Week 3 Practical Training

TaskFlow is a React Native + TypeScript task management application built with Expo.

## Features
- Login and registration screens with basic form validation (demo authentication only).
- React Navigation stack navigation.
- Task creation, reading, editing, deletion and completion.
- FlatList rendering and task filters.
- React Hooks (`useState`, `useEffect` concepts, `useMemo`, `useContext`).
- REST API integration using Axios and Fetch.
- Loading and error states.
- Reusable components and separated context, services, screens and types.

## Requirements
Install Node.js LTS and Expo-compatible dependencies.

## Run
```bash
npm install
npx expo start
```
For web:
```bash
npx expo start --web
```

## Demo login
Enter any valid email address and a password of at least 6 characters. Registration is also local demo behavior; no real authentication server is connected.

## API endpoints
- Axios: `https://dummyjson.com/todos?limit=10`
- Fetch: `https://dummyjson.com/users?limit=10`

An internet connection is required for the API screen.

## Project structure
```text
TaskFlow_Week3/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
└── src/
    ├── components/
    ├── context/
    ├── screens/
    ├── services/
    └── types/
```

## Important note
Tasks and demo account state are stored in React state only. They reset when the app restarts. This project demonstrates frontend CRUD and API integration; it does not claim production authentication or database persistence.
