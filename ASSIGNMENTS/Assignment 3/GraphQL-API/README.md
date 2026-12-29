# Assignment 3 - GraphQL API using Express

## Objective
Create a GraphQL API with Node.js and Express.js to query and mutate student records (`id`, `name`, `course`) backed by an in-memory dataset, and expose an interactive GraphiQL explorer at `http://localhost:4000/graphql`.

## Dependencies
- `express` (`^4.21.2`) — Web server framework
- `express-graphql` (`^0.12.0`) — Express middleware for GraphQL & GraphiQL UI
- `graphql` (`^15.9.0`) — Core GraphQL JavaScript reference implementation

## Folder Structure
```text
GraphQL-API/
├── screenshots/
│   ├── graphiql-query.png
│   ├── graphiql-student-by-id.png
│   └── graphiql-mutation-editor.png
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation Commands
```bash
npm install
```

## Execution Commands
```bash
node server.js
```
Open `http://localhost:4000/graphql` in a web browser to launch GraphiQL.

## GraphQL Schema Explanation
- **`Student` Object Type:** Defines fields `id: ID!`, `name: String!`, and `course: String!`.
- **`Query` Root Type:**
  - `students`: Returns `[Student]` representing all records in the in-memory student array.
  - `student(id: ID!)`: Returns a matching `Student` record or `null`.
- **`Mutation` Root Type:**
  - `addStudent(name: String!, course: String!)`: Appends a new student with an auto-incremented string ID and returns the created record.
  - `updateStudent(id: ID!, name: String, course: String)`: Updates fields on an existing student and returns the updated record.
  - `deleteStudent(id: ID!)`: Removes a student by ID and returns the deleted record.

## Sample Queries

### Retrieve All Students
```graphql
{
  students {
    id
    name
    course
  }
}
```

### Retrieve Individual Student by ID
```graphql
{
  student(id: "1") {
    id
    name
    course
  }
}
```

## Sample Mutations

### Add Student
```graphql
mutation {
  addStudent(name: "Aman", course: "CSE") {
    id
    name
    course
  }
}
```

### Update Student
```graphql
mutation {
  updateStudent(id: "6", name: "Aman Kumar", course: "B.Tech CSE") {
    id
    name
    course
  }
}
```

### Delete Student
```graphql
mutation {
  deleteStudent(id: "6") {
    id
    name
    course
  }
}
```

## Actual Testing Screenshots

### Query All Students in GraphiQL
![GraphiQL Query All Students](screenshots/graphiql-query.png)

### Query Student By ID in GraphiQL
![GraphiQL Student By ID](screenshots/graphiql-student-by-id.png)

### Add Student Mutation in GraphiQL
![GraphiQL Mutation Editor](screenshots/graphiql-mutation-editor.png)
