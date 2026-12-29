const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
} = require('graphql');

const app = express();
const PORT = process.env.PORT || 4000;

// In-memory dataset of sample students
const students = [
  { id: '1', name: 'Nikhil Tyagi', course: 'B.Tech CSE' },
  { id: '2', name: 'Ananya Verma', course: 'B.Tech IT' },
  { id: '3', name: 'Rohan Mehta', course: 'B.Tech AI & ML' },
  { id: '4', name: 'Priya Nair', course: 'BCA' },
  { id: '5', name: 'Kabir Sharma', course: 'MCA' },
];

let nextId = 6;

// GraphQL Student object type
const StudentType = new GraphQLObjectType({
  name: 'Student',
  description: 'Represents an enrolled student record',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    course: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

// Root Query type: fetch all students or a single student by ID
const RootQueryType = new GraphQLObjectType({
  name: 'Query',
  description: 'Root Query operations for Student records',
  fields: {
    students: {
      type: new GraphQLList(StudentType),
      description: 'Retrieve all students',
      resolve: () => students,
    },
    student: {
      type: StudentType,
      description: 'Retrieve a single student by ID',
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve: (_parent, args) => {
        return students.find((student) => student.id === String(args.id)) || null;
      },
    },
  },
});

// Root Mutation type: create, update, and delete students in memory
const RootMutationType = new GraphQLObjectType({
  name: 'Mutation',
  description: 'Root Mutation operations for Student records',
  fields: {
    addStudent: {
      type: StudentType,
      description: 'Add a new student record',
      args: {
        name: { type: new GraphQLNonNull(GraphQLString) },
        course: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: (_parent, args) => {
        const trimmedName = args.name.trim();
        const trimmedCourse = args.course.trim();

        if (!trimmedName || !trimmedCourse) {
          throw new Error('Both name and course must be non-empty strings.');
        }

        const newStudent = {
          id: String(nextId++),
          name: trimmedName,
          course: trimmedCourse,
        };
        students.push(newStudent);
        return newStudent;
      },
    },
    updateStudent: {
      type: StudentType,
      description: 'Update an existing student by ID',
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        name: { type: GraphQLString },
        course: { type: GraphQLString },
      },
      resolve: (_parent, args) => {
        const student = students.find((item) => item.id === String(args.id));
        if (!student) {
          throw new Error(`Student with ID "${args.id}" not found.`);
        }

        if (typeof args.name === 'string') {
          const trimmedName = args.name.trim();
          if (!trimmedName) throw new Error('Student name cannot be empty.');
          student.name = trimmedName;
        }

        if (typeof args.course === 'string') {
          const trimmedCourse = args.course.trim();
          if (!trimmedCourse) throw new Error('Course cannot be empty.');
          student.course = trimmedCourse;
        }

        return student;
      },
    },
    deleteStudent: {
      type: StudentType,
      description: 'Delete a student by ID and return the deleted record',
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
      },
      resolve: (_parent, args) => {
        const index = students.findIndex((item) => item.id === String(args.id));
        if (index === -1) {
          throw new Error(`Student with ID "${args.id}" not found.`);
        }
        const [removed] = students.splice(index, 1);
        return removed;
      },
    },
  },
});

const schema = new GraphQLSchema({
  query: RootQueryType,
  mutation: RootMutationType,
});

// Redirect root URL to the interactive GraphiQL explorer
app.get('/', (_req, res) => {
  res.redirect('/graphql');
});

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    graphiql: true,
  })
);

app.listen(PORT, () => {
  console.log(`GraphQL Student API running at http://localhost:${PORT}/graphql`);
});
