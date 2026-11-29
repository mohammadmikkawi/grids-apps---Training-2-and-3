# Week 3 – Technical Notes and Evidence Checklist

## 1. Flutter review and documentation (4 hours)
- Review widget tree, screens, navigation, form validation and project folders.
- Apply code review and refactoring principles to the previous Flutter project.
- Prepare README, screenshots and a short demo.
- Keep Flutter source as a separate project; TaskFlow is the new React Native project.

## 2. JavaScript, TypeScript and React (6 hours)
- JavaScript: variables, data types, functions, arrow functions, arrays, objects, map/filter, destructuring, promises and async/await.
- TypeScript: primitive types, arrays, object types, interfaces and typed functions.
- React: components, props, state and hooks.
- In TaskFlow: inspect typed props in TaskItem, Task and ApiTodo; state in screens and Context providers.

## 3. React Native UI (6 hours)
- Core components: View, Text, TextInput, Pressable, FlatList.
- StyleSheet, Flexbox, spacing, reusable components and responsive layouts.
- Screens: Login, Register, Home and TaskForm.

## 4. Navigation (5 hours)
- Native Stack Navigator.
- Login -> Home, Login -> Register, Home -> TaskForm, Home -> ApiDemo.
- Route parameters pass taskId when editing.

## 5. Forms and Lists (5 hours)
- Required-field, email and password validation.
- FlatList and stable keyExtractor.
- CRUD operations are implemented in TaskContext.

## 6. Mini-project review (4 hours)
- Reusable PrimaryButton and TaskItem components.
- Context and service separation.
- TypeScript types and consistent naming.
- Compare Flutter's widget-based UI with React Native's component-based UI.

## 7. APIs (5 hours)
- Axios GET request for todos.
- Fetch GET request for users.
- JSON parsing, loading indicator, try/catch and error message.

## 8. TaskFlow project (10 hours)
- Task manager idea and screen planning.
- Login and registration demo screens.
- Local task data model and state layer.
- Add, view, edit, delete and complete tasks.
- API demo screen and project documentation.

## Evidence to capture
1. Login screen.
2. Register screen.
3. Home screen with sample tasks.
4. Add task and edit task.
5. Completed filter and delete confirmation.
6. API screen after loading todos.
7. API screen after loading users.
8. Project folder structure and successful terminal run.

## Important implementation boundaries
- Login/register are frontend demonstrations, not real backend authentication.
- Task CRUD uses in-memory state, not a persistent database.
- API data is read from DummyJSON; API requests require internet.
- The Flutter review refers to review/documentation work on the separate Flutter project.
